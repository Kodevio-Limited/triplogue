import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Comment } from "@/models/Comment";
import { Story } from "@/models/Story";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string; commentId: string }>;
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, commentId } = await context.params;
    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(commentId)
    ) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    await connectDB();

    const [comment, story] = await Promise.all([
      Comment.findOne({ _id: commentId, storyId: id }),
      Story.findById(id).select("authorId").lean(),
    ]);

    if (!comment) {
      return NextResponse.json({ error: "Comment not found" }, { status: 404 });
    }

    const isCommentAuthor = comment.authorId.toString() === session.user.id;
    const isStoryAuthor = story && String(story.authorId) === session.user.id;
    const isAdmin = session.user.role === "admin";

    if (!isCommentAuthor && !isStoryAuthor && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await comment.deleteOne();
    return NextResponse.json({ message: "Comment deleted" });
  } catch (error) {
    console.error("DELETE /api/stories/[id]/comments/[commentId] error:", error);
    return NextResponse.json(
      { error: "Failed to delete comment" },
      { status: 500 }
    );
  }
}
