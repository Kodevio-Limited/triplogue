import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Story } from "@/models/Story";
import { User } from "@/models/User";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Please sign in to save trips to your dashboard." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid story ID" }, { status: 400 });
    }

    await connectDB();

    const storyExists = await Story.exists({ _id: id, status: "approved" });
    if (!storyExists) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    const user = await User.findById(session.user.id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const storyObjectId = new mongoose.Types.ObjectId(id);
    const alreadySaved = (user.savedStories ?? []).some(
      (sid) => sid.toString() === id
    );

    if (alreadySaved) {
      user.savedStories = user.savedStories.filter(
        (sid) => sid.toString() !== id
      );
    } else {
      user.savedStories.push(storyObjectId);
    }

    await user.save();

    return NextResponse.json({
      saved: !alreadySaved,
    });
  } catch (error) {
    console.error("POST /api/stories/[id]/bookmark error:", error);
    return NextResponse.json(
      { error: "Failed to update saved trips" },
      { status: 500 }
    );
  }
}
