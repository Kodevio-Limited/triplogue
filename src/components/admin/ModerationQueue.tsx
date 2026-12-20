"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Eye,
  CheckCircle2,
  MapPin,
  Star,
  Clock,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import type { SerializedStory, StoryStatus } from "@/types/story";
import {
  STORY_STATUS_META,
  cn,
  formatCurrency,
  formatDate,
} from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { StoryPreviewModal } from "@/components/admin/StoryPreviewModal";

interface ModerationQueueProps {
  initialStories: SerializedStory[];
}

const FILTER_TABS: Array<{ value: "pending" | "approved" | "declined" | "all"; label: string }> = [
  { value: "pending", label: "Pending Queue" },
  { value: "approved", label: "Approved" },
  { value: "declined", label: "Declined" },
  { value: "all", label: "All Stories" },
];

export function ModerationQueue({ initialStories }: ModerationQueueProps) {
  const [stories, setStories] = useState<SerializedStory[]>(initialStories);
  const [activeTab, setActiveTab] = useState<
    "pending" | "approved" | "declined" | "all"
  >("pending");
  const [previewStory, setPreviewStory] = useState<SerializedStory | null>(
    null
  );
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const filtered =
    activeTab === "all"
      ? stories
      : activeTab === "pending"
        ? stories.filter((s) => s.status === "pending" || s.hasPendingEdit)
        : stories.filter((s) => s.status === activeTab);

  const pendingCount = stories.filter(
    (s) => s.status === "pending" || s.hasPendingEdit
  ).length;

  function handleModerated(updated: SerializedStory) {
    setStories((prev) =>
      prev.map((s) => (s._id === updated._id ? updated : s))
    );
  }

  async function handleQuickApprove(story: SerializedStory) {
    setApprovingId(story._id);
    try {
      const res = await fetch(`/api/admin/stories/${story._id}/moderate`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve" }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not approve story");
        return;
      }

      handleModerated(data.story);
      toast.success(`"${story.title}" is now live on the public feed!`);
    } catch {
      toast.error("Failed to approve story");
    } finally {
      setApprovingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b pb-4">
        {FILTER_TABS.map((tab) => {
          const count =
            tab.value === "all"
              ? stories.length
              : tab.value === "pending"
                ? pendingCount
                : stories.filter(
                    (s) => s.status === (tab.value as StoryStatus)
                  ).length;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                activeTab === tab.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              {tab.label}
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs",
                  activeTab === tab.value
                    ? "bg-white/20 text-white"
                    : "bg-secondary text-foreground"
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Queue List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card p-12 text-center">
          <ShieldCheck className="mx-auto h-10 w-10 text-emerald-600" />
          <h3 className="mt-3 font-serif text-xl font-semibold">
            {activeTab === "pending" && pendingCount === 0
              ? "Moderation queue is all caught up!"
              : "No stories in this view"}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {activeTab === "pending"
              ? "New traveler submissions will appear here for your review."
              : "Switch tabs above to inspect other story statuses."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((story) => {
            const statusMeta = STORY_STATUS_META[story.status];

            return (
              <div
                key={story._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border/80 bg-card p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-4">
                  <div className="hidden h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-stone-200 sm:block">
                    {story.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={story.coverImage}
                        alt={story.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-stone-400">
                        No cover
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold",
                          statusMeta.badgeClass
                        )}
                      >
                        {statusMeta.label}
                      </span>
                      {story.hasPendingEdit && (
                        <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700">
                          Pending Edit
                        </span>
                      )}
                      {story.location && (
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <MapPin className="h-3 w-3 text-accent" />
                          {story.location}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                        {story.ratings.overall.toFixed(1)}
                      </span>
                      <span className="text-muted-foreground">
                        • {formatCurrency(story.expenses.total)}
                      </span>
                    </div>

                    <h3 className="font-serif text-lg font-semibold leading-snug text-foreground">
                      {story.title}
                    </h3>

                    <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>
                        By{" "}
                        <strong className="font-medium text-foreground">
                          {story.author?.name ?? "Traveler"}
                        </strong>
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDate(story.updatedAt)}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setPreviewStory(story)}
                  >
                    <Eye className="h-4 w-4" />
                    Preview &amp; Review
                  </Button>

                  {(story.status === "pending" || story.hasPendingEdit) && (
                    <Button
                      type="button"
                      size="sm"
                      className="bg-emerald-600 text-white hover:bg-emerald-700"
                      onClick={() => handleQuickApprove(story)}
                      disabled={approvingId === story._id}
                    >
                      {approvingId === story._id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                      {story.hasPendingEdit ? "Approve Update" : "Approve"}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <StoryPreviewModal
        story={previewStory}
        onClose={() => setPreviewStory(null)}
        onModerated={handleModerated}
      />
    </div>
  );
}
