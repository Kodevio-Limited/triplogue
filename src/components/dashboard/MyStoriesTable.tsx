"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  PenLine,
  Trash2,
  ExternalLink,
  AlertCircle,
  MapPin,
  Loader2,
  RefreshCw,
} from "lucide-react";
import type { SerializedStory } from "@/types/story";
import {
  STORY_STATUS_META,
  cn,
  formatCurrency,
  formatDate,
} from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ShareStoryModal } from "@/components/stories/ShareStoryModal";

interface MyStoriesTableProps {
  initialStories: SerializedStory[];
}

export function MyStoriesTable({ initialStories }: MyStoriesTableProps) {
  const router = useRouter();
  const [stories, setStories] = useState<SerializedStory[]>(initialStories);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`Delete "${title}"? This action cannot be undone.`)) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`/api/stories/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not delete story");
        return;
      }

      setStories((prev) => prev.filter((s) => s._id !== id));
      toast.success("Story deleted");
      router.refresh();
    } catch {
      toast.error("Failed to delete story");
    } finally {
      setDeletingId(null);
    }
  }

  if (stories.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed bg-card p-12 text-center">
        <h3 className="font-serif text-xl font-semibold">
          You haven&apos;t written any stories yet
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Start a draft, add your trip expenses and photos, and submit it for
          publication on the TripLogue feed.
        </p>
        <Button variant="accent" className="mt-5" asChild>
          <Link href="/dashboard/new">
            <PenLine className="h-4 w-4" />
            Write Your First Story
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {stories.map((story) => {
        const statusMeta = STORY_STATUS_META[story.status];

        return (
          <div
            key={story._id}
            className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm"
          >
            <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <div className="hidden h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-stone-200 sm:block">
                  {story.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={story.coverImage}
                      alt={story.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[10px] text-stone-400">
                      No cover
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                        statusMeta.badgeClass
                      )}
                    >
                      {statusMeta.label}
                    </span>
                    {story.hasPendingEdit && (
                      <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                        Update Pending Review
                      </span>
                    )}
                    {story.location && (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {story.location}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      • {formatCurrency(story.expenses.total)}
                    </span>
                  </div>

                  <h3 className="font-serif text-lg font-semibold leading-snug text-foreground">
                    {story.title}
                  </h3>

                  <p className="text-xs text-muted-foreground">
                    Updated {formatDate(story.updatedAt)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {story.status === "approved" && (
                  <>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/stories/${story.slug}`}>
                        <ExternalLink className="h-3.5 w-3.5" />
                        View Live
                      </Link>
                    </Button>
                    <ShareStoryModal story={story} triggerVariant="secondary" />
                  </>
                )}

                {story.status === "declined" ? (
                  <Button variant="accent" size="sm" asChild>
                    <Link href={`/dashboard/edit/${story._id}`}>
                      <RefreshCw className="h-3.5 w-3.5" />
                      Edit &amp; Resubmit
                    </Link>
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/dashboard/edit/${story._id}`}>
                      <PenLine className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                  </Button>
                )}

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(story._id, story.title)}
                  disabled={deletingId === story._id}
                  className="text-muted-foreground hover:text-destructive"
                  title="Delete story"
                >
                  {deletingId === story._id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {story.status === "declined" && story.adminFeedback && (
              <div className="flex items-start gap-2.5 border-t border-rose-200/80 bg-rose-50/80 px-5 py-3.5 text-sm text-rose-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <div>
                  <span className="font-semibold">Moderator Feedback: </span>
                  <span>{story.adminFeedback}</span>
                </div>
              </div>
            )}

            {story.status === "approved" && story.editFeedback && (
              <div className="flex items-start gap-2.5 border-t border-rose-200/80 bg-rose-50/80 px-5 py-3.5 text-sm text-rose-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <div>
                  <span className="font-semibold">
                    Last Update Declined (Previous version is still live):{" "}
                  </span>
                  <span>{story.editFeedback}</span>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
