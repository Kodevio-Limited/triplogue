"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  MapPin,
  Star,
  Calendar,
  ArrowRight,
  FileDiff,
} from "lucide-react";
import type { SerializedStory } from "@/types/story";
import { moderateStorySchema } from "@/lib/validations/admin";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RatingBreakdown } from "@/components/stories/RatingBreakdown";
import { ExpenseTable } from "@/components/stories/ExpenseTable";
import { TravelTips } from "@/components/stories/TravelTips";

interface StoryPreviewModalProps {
  story: SerializedStory | null;
  onClose: () => void;
  onModerated: (updatedStory: SerializedStory) => void;
}

export function StoryPreviewModal({
  story,
  onClose,
  onModerated,
}: StoryPreviewModalProps) {
  const [showDeclineBox, setShowDeclineBox] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [feedbackError, setFeedbackError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  if (!story) return null;

  const isEditReview = Boolean(
    story.status === "approved" && story.hasPendingEdit && story.pendingEdit
  );
  const pending = story.pendingEdit;

  // Compute which fields changed for Edit Review
  const changedFields: string[] = [];
  if (isEditReview && pending) {
    if (pending.title !== story.title) changedFields.push("Title");
    if (pending.location !== story.location) changedFields.push("Location");
    if (pending.coverImage !== story.coverImage)
      changedFields.push("Cover Photo");
    if (pending.content !== story.content) changedFields.push("Story Content");
    if (JSON.stringify(pending.gallery) !== JSON.stringify(story.gallery))
      changedFields.push("Photo Gallery");
    if (JSON.stringify(pending.ratings) !== JSON.stringify(story.ratings))
      changedFields.push("Ratings");
    if (JSON.stringify(pending.expenses) !== JSON.stringify(story.expenses))
      changedFields.push("Expenses");
    if (JSON.stringify(pending.tips) !== JSON.stringify(story.tips))
      changedFields.push("Travel Tips");
  }

  const displayData = isEditReview && pending ? pending : story;

  async function handleAction(action: "approve" | "decline") {
    if (!story) return;
    setFeedbackError("");

    const payload =
      action === "approve"
        ? { action: "approve" as const }
        : { action: "decline" as const, adminFeedback: feedback };

    const parsed = moderateStorySchema.safeParse(payload);
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFeedbackError(
        flat.adminFeedback?.[0] ?? "Please provide valid moderation feedback."
      );
      return;
    }

    setIsProcessing(true);
    try {
      const res = await fetch(`/api/admin/stories/${story._id}/moderate`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Moderation action failed");
        return;
      }

      toast.success(data.message);
      setShowDeclineBox(false);
      setFeedback("");
      onModerated(data.story);
      onClose();
    } catch {
      toast.error("Network error while moderating story");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <Dialog
      open={Boolean(story)}
      onOpenChange={(open) => {
        if (!open) {
          setShowDeclineBox(false);
          setFeedback("");
          setFeedbackError("");
          onClose();
        }
      }}
    >
      <DialogContent className="max-w-4xl">
        <DialogHeader className="pr-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {isEditReview && (
              <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700">
                <FileDiff className="h-3 w-3" />
                Pending Edit Review
              </span>
            )}
            {displayData.location && (
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 font-medium text-foreground">
                <MapPin className="h-3 w-3 text-accent" />
                {displayData.location}
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-800">
              <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
              {displayData.ratings.overall.toFixed(1)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {formatDate(
                isEditReview && pending ? pending.submittedAt : story.updatedAt
              )}
            </span>
          </div>
          <DialogTitle className="pt-1 text-2xl">
            {displayData.title}
          </DialogTitle>
          <DialogDescription>
            Submitted by{" "}
            <span className="font-medium text-foreground">
              {story.author?.name ?? "Traveler"}
            </span>
            {story.author?.email ? ` (${story.author.email})` : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-2">
          {/* Edit Diff Summary Banner */}
          {isEditReview && pending && (
            <div className="space-y-4 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="flex items-center gap-1.5 text-sm font-semibold text-indigo-950">
                    <FileDiff className="h-4 w-4 text-indigo-600" />
                    Changes Requested by Author
                  </h4>
                  <p className="text-xs text-indigo-800/80">
                    Approving will replace the live story with these updates.
                    Declining keeps the current live version unchanged.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {changedFields.length > 0 ? (
                    changedFields.map((field) => (
                      <span
                        key={field}
                        className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800"
                      >
                        {field}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-indigo-700">
                      No field differences detected
                    </span>
                  )}
                </div>
              </div>

              {/* Field-by-field Before vs After */}
              <div className="space-y-3 text-sm">
                {pending.title !== story.title && (
                  <div className="rounded-xl border bg-white p-3">
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Title
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-rose-50 px-2 py-0.5 text-rose-800 line-through">
                        {story.title}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="rounded bg-emerald-50 px-2 py-0.5 font-medium text-emerald-900">
                        {pending.title}
                      </span>
                    </div>
                  </div>
                )}

                {pending.location !== story.location && (
                  <div className="rounded-xl border bg-white p-3">
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Location
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-rose-50 px-2 py-0.5 text-rose-800 line-through">
                        {story.location || "(empty)"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="rounded bg-emerald-50 px-2 py-0.5 font-medium text-emerald-900">
                        {pending.location}
                      </span>
                    </div>
                  </div>
                )}

                {pending.coverImage !== story.coverImage && (
                  <div className="rounded-xl border bg-white p-3">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Cover Photo
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <p className="mb-1 text-xs font-medium text-rose-700">
                          Current Live
                        </p>
                        {story.coverImage && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={story.coverImage}
                            alt="Current cover"
                            className="h-36 w-full rounded-lg object-cover opacity-80"
                          />
                        )}
                      </div>
                      <div>
                        <p className="mb-1 text-xs font-medium text-emerald-700">
                          Proposed Update
                        </p>
                        {pending.coverImage && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={pending.coverImage}
                            alt="Updated cover"
                            className="h-36 w-full rounded-lg object-cover ring-2 ring-emerald-400"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {pending.content !== story.content && (
                  <div className="rounded-xl border bg-white p-3">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Story Content Comparison
                    </p>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div className="rounded-lg border border-rose-200 bg-rose-50/40 p-3">
                        <p className="mb-1.5 text-xs font-semibold text-rose-800">
                          Current Live Version
                        </p>
                        <div
                          className="prose prose-sm prose-stone max-w-none"
                          dangerouslySetInnerHTML={{ __html: story.content }}
                        />
                      </div>
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3">
                        <p className="mb-1.5 text-xs font-semibold text-emerald-800">
                          Proposed Updated Version
                        </p>
                        <div
                          className="prose prose-sm prose-stone max-w-none"
                          dangerouslySetInnerHTML={{ __html: pending.content }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {JSON.stringify(pending.expenses) !==
                  JSON.stringify(story.expenses) && (
                  <div className="rounded-xl border bg-white p-3">
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Expenses
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded bg-rose-50 px-2 py-1 text-rose-800 line-through">
                        {formatCurrency(story.expenses.total)} (
                        {story.expenses.budgetTag})
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="rounded bg-emerald-50 px-2 py-1 font-semibold text-emerald-900">
                        {formatCurrency(pending.expenses.total)} (
                        {pending.expenses.budgetTag})
                      </span>
                    </div>
                  </div>
                )}

                {JSON.stringify(pending.ratings) !==
                  JSON.stringify(story.ratings) && (
                  <div className="rounded-xl border bg-white p-3">
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Overall Rating
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded bg-rose-50 px-2 py-1 text-rose-800 line-through">
                        ★ {story.ratings.overall.toFixed(1)}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="rounded bg-emerald-50 px-2 py-1 font-semibold text-emerald-900">
                        ★ {pending.ratings.overall.toFixed(1)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Full Preview of the Submitted / Proposed Version */}
          {displayData.coverImage && (
            <div className="overflow-hidden rounded-xl border bg-stone-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={displayData.coverImage}
                alt={displayData.title}
                className="max-h-72 w-full object-cover"
              />
            </div>
          )}

          {!isEditReview && (
            <div
              className="prose prose-stone max-w-none rounded-xl border bg-background p-5 prose-headings:font-serif"
              dangerouslySetInnerHTML={{ __html: displayData.content }}
            />
          )}

          {displayData.gallery.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold">
                Gallery ({displayData.gallery.length})
              </h4>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {displayData.gallery.map((item, idx) => (
                  <div
                    key={`${item.url}-${idx}`}
                    className="overflow-hidden rounded-lg border bg-card"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.url}
                      alt={item.caption || `Photo ${idx + 1}`}
                      className="aspect-[4/3] w-full object-cover"
                    />
                    {item.caption && (
                      <p className="p-2 text-[11px] text-muted-foreground">
                        {item.caption}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <RatingBreakdown ratings={displayData.ratings} />
            <ExpenseTable expenses={displayData.expenses} />
          </div>

          <TravelTips tips={displayData.tips} />

          {/* Decline Feedback Input */}
          {showDeclineBox && (
            <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50/70 p-4">
              <Label htmlFor="adminFeedback" className="text-rose-900">
                Required Feedback for Author *
              </Label>
              <Textarea
                id="adminFeedback"
                placeholder={
                  isEditReview
                    ? "Explain why this update was declined (the previous approved version will stay live)..."
                    : "Explain clearly what needs to be improved..."
                }
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="bg-white"
              />
              {feedbackError && (
                <p className="text-xs font-medium text-destructive">
                  {feedbackError}
                </p>
              )}
              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowDeclineBox(false);
                    setFeedbackError("");
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => handleAction("decline")}
                  disabled={isProcessing}
                >
                  {isProcessing && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  {isEditReview
                    ? "Decline Update (Keep Previous Live)"
                    : "Confirm Decline & Send Feedback"}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Moderation Footer */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-4">
          {!showDeclineBox && (
            <Button
              type="button"
              variant="outline"
              className="border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
              onClick={() => setShowDeclineBox(true)}
              disabled={isProcessing}
            >
              <XCircle className="h-4 w-4" />
              {isEditReview ? "Decline Update" : "Decline with Feedback"}
            </Button>
          )}

          <Button
            type="button"
            className="bg-emerald-600 text-white hover:bg-emerald-700"
            onClick={() => handleAction("approve")}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            {isEditReview
              ? "Approve Update & Publish"
              : "Approve & Publish"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
