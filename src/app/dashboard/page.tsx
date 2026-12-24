import Link from "next/link";
import {
  PenLine,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Bookmark,
} from "lucide-react";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Story } from "@/models/Story";
import { User } from "@/models/User";
import { serializeStory } from "@/lib/serialize";
import { Button } from "@/components/ui/button";
import { MyStoriesTable } from "@/components/dashboard/MyStoriesTable";
import { StoryCard } from "@/components/stories/StoryCard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  await connectDB();

  const [docs, currentUser] = await Promise.all([
    Story.find({ authorId: session!.user.id })
      .sort({ updatedAt: -1 })
      .populate("authorId", "name email image")
      .lean(),
    User.findById(session!.user.id).select("savedStories").lean(),
  ]);

  const savedIds = currentUser?.savedStories ?? [];
  const savedDocs =
    savedIds.length > 0
      ? await Story.find({ _id: { $in: savedIds }, status: "approved" })
          .sort({ createdAt: -1 })
          .populate("authorId", "name image")
          .lean()
      : [];

  const stories = docs.map(serializeStory);
  const savedStories = savedDocs.map(serializeStory);

  const counts = {
    draft: stories.filter((s) => s.status === "draft").length,
    pending: stories.filter((s) => s.status === "pending").length,
    approved: stories.filter((s) => s.status === "approved").length,
    declined: stories.filter((s) => s.status === "declined").length,
  };

  return (
    <div className="container max-w-5xl space-y-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight">
            My Travel Stories
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your drafts, track moderation reviews, and publish new
            journeys.
          </p>
        </div>

        <Button variant="accent" asChild>
          <Link href="/dashboard/new">
            <PenLine className="h-4 w-4" />
            Write New Story
          </Link>
        </Button>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <FileText className="h-4 w-4 text-stone-500" />
            Drafts
          </div>
          <p className="mt-2 font-serif text-2xl font-bold">{counts.draft}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Clock className="h-4 w-4 text-amber-500" />
            Pending
          </div>
          <p className="mt-2 font-serif text-2xl font-bold">{counts.pending}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Approved
          </div>
          <p className="mt-2 font-serif text-2xl font-bold">
            {counts.approved}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <AlertCircle className="h-4 w-4 text-rose-500" />
            Declined
          </div>
          <p className="mt-2 font-serif text-2xl font-bold">
            {counts.declined}
          </p>
        </div>
      </div>

      <MyStoriesTable initialStories={stories} />

      {/* Saved / Bookmarked Trips */}
      <section className="space-y-4 border-t border-border/80 pt-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-serif text-2xl font-bold tracking-tight">
              <Bookmark className="h-5 w-5 text-accent" />
              Saved Trips
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Stories you bookmarked to plan your future journeys.
            </p>
          </div>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
            {savedStories.length}
          </span>
        </div>

        {savedStories.length === 0 ? (
          <div className="rounded-2xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
            No saved trips yet. Click <strong>Save Trip</strong> on any story
            page to bookmark it here.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {savedStories.map((story, idx) => (
              <StoryCard key={story._id} story={story} index={idx} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
