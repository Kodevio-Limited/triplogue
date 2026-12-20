import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Story } from "@/models/Story";
import "@/models/User";
import { storyPayloadSchema } from "@/lib/validations/story";
import { generateUniqueSlug } from "@/lib/slugify";
import { sanitizeRichText } from "@/lib/sanitize";
import { serializeStory } from "@/lib/serialize";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid story ID" }, { status: 400 });
    }

    await connectDB();
    const story = await Story.findById(id)
      .populate("authorId", "name email image")
      .lean();

    if (!story) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    if (story.status !== "approved") {
      const session = await auth();
      const authorId =
        typeof story.authorId === "object" && story.authorId !== null && "_id" in story.authorId
          ? String(story.authorId._id)
          : String(story.authorId);

      const isOwner = session?.user?.id === authorId;
      const isAdmin = session?.user?.role === "admin";

      if (!isOwner && !isAdmin) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    return NextResponse.json({ story: serializeStory(story) });
  } catch (error) {
    console.error("GET /api/stories/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to load story" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid story ID" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = storyPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    await connectDB();
    const story = await Story.findById(id);

    if (!story) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    const isOwner = story.authorId.toString() === session.user.id;
    const isAdmin = session.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const data = parsed.data;
    const sanitizedContent = sanitizeRichText(data.content ?? "");

    // If the story is already approved & live, store edits as a pending revision
    // so the live published version stays unchanged until an admin approves the update.
    if (story.status === "approved") {
      if (data.intent === "draft") {
        return NextResponse.json(
          {
            error:
              "Published stories cannot be reverted to draft. Click 'Submit Update for Review' to send changes to the admin.",
          },
          { status: 400 }
        );
      }

      story.pendingEdit = {
        title: data.title,
        location: data.location,
        content: sanitizedContent,
        coverImage: data.coverImage,
        gallery: data.gallery,
        ratings: {
          hygiene: data.ratings.hygiene ?? 0,
          safety: data.ratings.safety ?? 0,
          valueForMoney: data.ratings.valueForMoney ?? 0,
          foodQuality: data.ratings.foodQuality ?? 0,
          overall: 0,
        },
        expenses: {
          transport: data.expenses.transport ?? 0,
          stay: data.expenses.stay ?? 0,
          food: data.expenses.food ?? 0,
          entryFees: data.expenses.entryFees ?? 0,
          total: 0,
          budgetTag: data.expenses.budgetTag ?? "mid-range",
        },
        tips: {
          bestSeason: data.tips.bestSeason ?? "",
          transportMode: data.tips.transportMode ?? "",
          localRules: data.tips.localRules ?? "",
        },
        submittedAt: new Date(),
      };
      story.hasPendingEdit = true;
      story.editFeedback = "";

      await story.save();

      const populated = await Story.findById(story._id)
        .populate("authorId", "name email image")
        .lean();

      return NextResponse.json({
        message:
          "Update submitted for admin review. Your previous version remains live until approved.",
        story: populated
          ? serializeStory(populated)
          : serializeStory(story.toObject()),
      });
    }

    const titleChanged = data.title !== story.title;

    story.title = data.title;
    if (titleChanged) {
      story.slug = await generateUniqueSlug(data.title, story._id.toString());
    }
    story.location = data.location;
    story.content = sanitizedContent;
    story.coverImage = data.coverImage;
    story.gallery = data.gallery;
    story.ratings = {
      hygiene: data.ratings.hygiene ?? 0,
      safety: data.ratings.safety ?? 0,
      valueForMoney: data.ratings.valueForMoney ?? 0,
      foodQuality: data.ratings.foodQuality ?? 0,
      overall: 0,
    };
    story.expenses = {
      transport: data.expenses.transport ?? 0,
      stay: data.expenses.stay ?? 0,
      food: data.expenses.food ?? 0,
      entryFees: data.expenses.entryFees ?? 0,
      total: 0,
      budgetTag: data.expenses.budgetTag ?? "mid-range",
    };
    story.tips = {
      bestSeason: data.tips.bestSeason ?? "",
      transportMode: data.tips.transportMode ?? "",
      localRules: data.tips.localRules ?? "",
    };

    if (data.intent === "submit") {
      story.status = "pending";
      story.adminFeedback = "";
    } else {
      story.status = "draft";
    }

    await story.save();

    const populated = await Story.findById(story._id)
      .populate("authorId", "name email image")
      .lean();

    return NextResponse.json({
      message:
        data.intent === "submit"
          ? "Story submitted for moderation"
          : "Draft updated",
      story: populated
        ? serializeStory(populated)
        : serializeStory(story.toObject()),
    });
  } catch (error) {
    console.error("PATCH /api/stories/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update story" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid story ID" }, { status: 400 });
    }

    await connectDB();
    const story = await Story.findById(id);

    if (!story) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    const isOwner = story.authorId.toString() === session.user.id;
    const isAdmin = session.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await story.deleteOne();

    return NextResponse.json({ message: "Story deleted successfully" });
  } catch (error) {
    console.error("DELETE /api/stories/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete story" },
      { status: 500 }
    );
  }
}
