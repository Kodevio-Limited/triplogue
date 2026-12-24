import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Story } from "@/models/Story";
import { Comment } from "@/models/Comment";
import "@/models/User";
import { createCommentSchema } from "@/lib/validations/story";
import { serializeComment } from "@/lib/serialize";

export const runtime = "nodejs";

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
    const docs = await Comment.find({ storyId: id })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate("authorId", "name image")
      .lean();

    return NextResponse.json({
      comments: docs.map(serializeComment),
    });
  } catch (error) {
    console.error("GET /api/stories/[id]/comments error:", error);
    return NextResponse.json(
      { error: "Failed to load comments" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Please sign in to post a comment or question." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid story ID" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = createCommentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid comment" },
        { status: 400 }
      );
    }

    await connectDB();

    const storyExists = await Story.exists({ _id: id, status: "approved" });
    if (!storyExists) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    const created = await Comment.create({
      storyId: id,
      authorId: session.user.id,
      content: parsed.data.content,
    });

    const populated = await Comment.findById(created._id)
      .populate("authorId", "name image")
      .lean();

    return NextResponse.json(
      {
        message: "Comment posted!",
        comment: populated
          ? serializeComment(populated)
          : serializeComment(created.toObject()),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/stories/[id]/comments error:", error);
    return NextResponse.json(
      { error: "Failed to post comment" },
      { status: 500 }
    );
  }
}
