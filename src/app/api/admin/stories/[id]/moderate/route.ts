import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Story } from "@/models/Story";
import "@/models/User";
import { moderateStorySchema } from "@/lib/validations/admin";
import { serializeStory } from "@/lib/serialize";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.user.role !== "admin") {
      return NextResponse.json(
        { error: "Forbidden: Admin access required" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid story ID" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = moderateStorySchema.safeParse(body);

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

    const isPendingEditReview = Boolean(
      story.status === "approved" && story.hasPendingEdit && story.pendingEdit
    );

    if (isPendingEditReview && story.pendingEdit) {
      if (parsed.data.action === "approve") {
        story.title = story.pendingEdit.title;
        story.location = story.pendingEdit.location;
        story.content = story.pendingEdit.content;
        story.coverImage = story.pendingEdit.coverImage;
        story.gallery = story.pendingEdit.gallery;
        story.ratings = story.pendingEdit.ratings;
        story.expenses = story.pendingEdit.expenses;
        story.tips = story.pendingEdit.tips;
        story.pendingEdit = null;
        story.hasPendingEdit = false;
        story.editFeedback = "";
      } else {
        // Keep the live approved version untouched; discard pending edit with feedback
        story.pendingEdit = null;
        story.hasPendingEdit = false;
        story.editFeedback = parsed.data.adminFeedback;
      }
    } else if (parsed.data.action === "approve") {
      story.status = "approved";
      story.adminFeedback = "";
    } else {
      story.status = "declined";
      story.adminFeedback = parsed.data.adminFeedback;
    }

    await story.save();

    const populated = await Story.findById(story._id)
      .populate("authorId", "name email image")
      .lean();

    const responseMessage = isPendingEditReview
      ? parsed.data.action === "approve"
        ? "Story update approved and published live!"
        : "Update declined with feedback. Previous approved version remains live."
      : parsed.data.action === "approve"
        ? "Story approved and published to the public feed"
        : "Story declined with feedback sent to the author";

    return NextResponse.json({
      message: responseMessage,
      story: populated
        ? serializeStory(populated)
        : serializeStory(story.toObject()),
    });
  } catch (error) {
    console.error("PATCH /api/admin/stories/[id]/moderate error:", error);
    return NextResponse.json(
      { error: "Failed to moderate story" },
      { status: 500 }
    );
  }
}
