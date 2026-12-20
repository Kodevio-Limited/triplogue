import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import mongoose from "mongoose";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Story } from "@/models/Story";
import "@/models/User";
import { serializeStory } from "@/lib/serialize";
import { StoryForm } from "@/components/editor/StoryForm";

export const dynamic = "force-dynamic";

interface EditStoryPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditStoryPage({ params }: EditStoryPageProps) {
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/dashboard/edit/${id}`);
  }

  await connectDB();
  const doc = await Story.findById(id)
    .populate("authorId", "name email image")
    .lean();

  if (!doc) {
    notFound();
  }

  const story = serializeStory(doc);
  const isOwner = story.authorId === session.user.id;
  const isAdmin = session.user.role === "admin";

  if (!isOwner && !isAdmin) {
    redirect("/dashboard");
  }

  return (
    <div className="container max-w-4xl space-y-6 py-10">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight">
          {story.status === "declined" ? "Edit & Resubmit Story" : "Edit Story"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your story details, ratings, or expenses below.
        </p>
      </div>

      <StoryForm initialStory={story} />
    </div>
  );
}
