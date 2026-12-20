import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Story, STORY_STATUSES, type StoryStatus } from "@/models/Story";
import "@/models/User";
import { serializeStory } from "@/lib/serialize";

export async function GET(request: Request) {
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

    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status") ?? "pending";

    await connectDB();

    const filter: Record<string, unknown> = {};
    if (statusParam === "pending") {
      filter.$or = [{ status: "pending" }, { hasPendingEdit: true }];
    } else if (
      statusParam !== "all" &&
      STORY_STATUSES.includes(statusParam as StoryStatus)
    ) {
      filter.status = statusParam;
    }

    const stories = await Story.find(filter)
      .sort({ updatedAt: -1 })
      .populate("authorId", "name email image")
      .lean();

    return NextResponse.json({
      stories: stories.map(serializeStory),
    });
  } catch (error) {
    console.error("GET /api/admin/stories error:", error);
    return NextResponse.json(
      { error: "Failed to fetch moderation queue" },
      { status: 500 }
    );
  }
}
