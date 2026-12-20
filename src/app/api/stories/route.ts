import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Story } from "@/models/Story";
import "@/models/User";
import {
  storyFilterSchema,
  storyPayloadSchema,
} from "@/lib/validations/story";
import { generateUniqueSlug } from "@/lib/slugify";
import { sanitizeRichText } from "@/lib/sanitize";
import { serializeStory } from "@/lib/serialize";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const mine = searchParams.get("mine") === "true";

    await connectDB();

    if (mine) {
      const session = await auth();
      if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const stories = await Story.find({ authorId: session.user.id })
        .sort({ updatedAt: -1 })
        .populate("authorId", "name email image")
        .lean();

      return NextResponse.json({
        stories: stories.map(serializeStory),
      });
    }

    const parsed = storyFilterSchema.safeParse({
      search: searchParams.get("search") || undefined,
      location: searchParams.get("location") || undefined,
      budgetTag: searchParams.get("budgetTag") || undefined,
      minRating: searchParams.get("minRating") || undefined,
      page: searchParams.get("page") || undefined,
      limit: searchParams.get("limit") || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid filter parameters", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { search, location, budgetTag, minRating, page, limit } = parsed.data;

    const filter: Record<string, unknown> = { status: "approved" };

    if (location) {
      filter.location = { $regex: escapeRegex(location), $options: "i" };
    }

    if (budgetTag) {
      filter["expenses.budgetTag"] = budgetTag;
    }

    if (minRating) {
      filter["ratings.overall"] = { $gte: minRating };
    }

    if (search) {
      const regex = { $regex: escapeRegex(search), $options: "i" };
      filter.$or = [{ title: regex }, { location: regex }];
    }

    const skip = (page - 1) * limit;

    const [stories, total] = await Promise.all([
      Story.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("authorId", "name image")
        .lean(),
      Story.countDocuments(filter),
    ]);

    return NextResponse.json({
      stories: stories.map(serializeStory),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/stories error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stories" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

    const data = parsed.data;
    await connectDB();

    const slug = await generateUniqueSlug(data.title);
    const cleanContent = sanitizeRichText(data.content ?? "");
    const status = data.intent === "submit" ? "pending" : "draft";

    const story = await Story.create({
      title: data.title,
      slug,
      location: data.location,
      content: cleanContent,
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
      authorId: session.user.id,
      status,
      adminFeedback: "",
    });

    const populated = await Story.findById(story._id)
      .populate("authorId", "name email image")
      .lean();

    return NextResponse.json(
      {
        message:
          status === "pending"
            ? "Story submitted for moderation"
            : "Draft saved",
        story: populated ? serializeStory(populated) : serializeStory(story.toObject()),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/stories error:", error);
    return NextResponse.json(
      { error: "Failed to save story" },
      { status: 500 }
    );
  }
}
