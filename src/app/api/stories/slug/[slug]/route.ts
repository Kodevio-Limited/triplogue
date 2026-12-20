import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Story } from "@/models/Story";
import "@/models/User";
import { serializeStory } from "@/lib/serialize";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    await connectDB();

    const story = await Story.findOne({ slug, status: "approved" })
      .populate("authorId", "name image")
      .lean();

    if (!story) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    return NextResponse.json({ story: serializeStory(story) });
  } catch (error) {
    console.error("GET /api/stories/slug/[slug] error:", error);
    return NextResponse.json(
      { error: "Failed to load story" },
      { status: 500 }
    );
  }
}
