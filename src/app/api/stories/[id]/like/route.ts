import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Story } from "@/models/Story";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Please sign in to mark stories as helpful." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid story ID" }, { status: 400 });
    }

    await connectDB();
    const story = await Story.findOne({ _id: id, status: "approved" });
    if (!story) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    const userObjectId = new mongoose.Types.ObjectId(session.user.id);
    const alreadyLiked = story.likes.some(
      (uid) => uid.toString() === session.user.id
    );

    if (alreadyLiked) {
      story.likes = story.likes.filter(
        (uid) => uid.toString() !== session.user.id
      );
    } else {
      story.likes.push(userObjectId);
    }

    await story.save();

    return NextResponse.json({
      liked: !alreadyLiked,
      likesCount: story.likes.length,
    });
  } catch (error) {
    console.error("POST /api/stories/[id]/like error:", error);
    return NextResponse.json(
      { error: "Failed to update helpful status" },
      { status: 500 }
    );
  }
}
