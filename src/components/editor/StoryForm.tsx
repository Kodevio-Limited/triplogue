"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Star,
  Save,
  Send,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Wallet,
  Eye,
  MapPin,
} from "lucide-react";
import type { BudgetTag, IGalleryItem } from "@/models/Story";
import type { SerializedStory } from "@/types/story";
import { submitStorySchema } from "@/lib/validations/story";
import { BUDGET_TAG_META, cn, formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TiptapEditor } from "@/components/editor/TiptapEditor";
import {
  CoverImageUploader,
  GalleryUploader,
} from "@/components/editor/ImageUploader";
import { RatingBreakdown } from "@/components/stories/RatingBreakdown";
import { ExpenseTable } from "@/components/stories/ExpenseTable";
import { TravelTips } from "@/components/stories/TravelTips";
import { StoryGallery } from "@/components/stories/StoryGallery";

interface StoryFormProps {
  initialStory?: SerializedStory;
}

const RATING_FIELDS = [
  { key: "hygiene", label: "Hygiene & Cleanliness" },
  { key: "safety", label: "Safety" },
  { key: "valueForMoney", label: "Value for Money" },
  { key: "foodQuality", label: "Food Quality" },
] as const;

const BUDGET_CHOICES: Array<{ value: BudgetTag; label: string; desc: string }> =
  [
    { value: "budget", label: "Budget", desc: "Backpacker & frugal stays" },
    { value: "mid-range", label: "Mid-Range", desc: "Comfortable & balanced" },
    { value: "luxury", label: "Luxury", desc: "Resorts & premium travel" },
  ];

export function StoryForm({ initialStory }: StoryFormProps) {
  const router = useRouter();
  const [storyId, setStoryId] = useState<string | null>(
    initialStory?._id ?? null
  );

  // If editing an approved story that already has a pending edit, pre-fill from the pending edit
  const source =
    initialStory?.status === "approved" &&
    initialStory.hasPendingEdit &&
    initialStory.pendingEdit
      ? initialStory.pendingEdit
      : initialStory;

  const isEditingApproved = initialStory?.status === "approved";

  const [title, setTitle] = useState(source?.title ?? "");
  const [location, setLocation] = useState(source?.location ?? "");
  const [content, setContent] = useState(source?.content ?? "");
  const [coverImage, setCoverImage] = useState(source?.coverImage ?? "");
  const [gallery, setGallery] = useState<IGalleryItem[]>(source?.gallery ?? []);

  const [ratings, setRatings] = useState({
    hygiene: source?.ratings.hygiene ?? 4,
    safety: source?.ratings.safety ?? 4,
    valueForMoney: source?.ratings.valueForMoney ?? 4,
    foodQuality: source?.ratings.foodQuality ?? 4,
  });

  const [expenses, setExpenses] = useState({
    transport: source?.expenses.transport ?? 0,
    stay: source?.expenses.stay ?? 0,
    food: source?.expenses.food ?? 0,
    entryFees: source?.expenses.entryFees ?? 0,
    budgetTag: (source?.expenses.budgetTag ?? "mid-range") as BudgetTag,
  });

  const [tips, setTips] = useState({
    bestSeason: source?.tips.bestSeason ?? "",
    transportMode: source?.tips.transportMode ?? "",
    localRules: source?.tips.localRules ?? "",
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<string>("");
  const [showPreview, setShowPreview] = useState(false);

  const hasMountedRef = useRef(false);
  const draftKey = `triplogue_draft_${initialStory?._id ?? "new"}`;

  const totalExpense =
    (Number(expenses.transport) || 0) +
    (Number(expenses.stay) || 0) +
    (Number(expenses.food) || 0) +
    (Number(expenses.entryFees) || 0);

  const overallRating =
    Math.round(
      ((ratings.hygiene +
        ratings.safety +
        ratings.valueForMoney +
        ratings.foodQuality) /
        4) *
        10
    ) / 10;

  // Save draft to localStorage & debounced DB auto-save (for new or draft stories)
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const snapshot = {
      title,
      location,
      content,
      coverImage,
      gallery,
      ratings,
      expenses,
      tips,
    };

    try {
      localStorage.setItem(draftKey, JSON.stringify(snapshot));
    } catch {
      // Ignore storage quota errors
    }

    // Only auto-save to DB when editing a new story or an existing draft
    if (
      initialStory &&
      initialStory.status !== "draft"
    ) {
      return;
    }

    if (!title.trim() && !content.trim()) {
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setAutoSaveStatus("Saving draft...");
        const endpoint = storyId ? `/api/stories/${storyId}` : "/api/stories";
        const method = storyId ? "PATCH" : "POST";

        const res = await fetch(endpoint, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...snapshot, intent: "draft" }),
        });

        if (res.ok) {
          const data = await res.json();
          if (!storyId && data.story?._id) {
            setStoryId(data.story._id);
          }
          const time = new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          });
          setAutoSaveStatus(`Draft saved at ${time}`);
        }
      } catch {
        setAutoSaveStatus("Local draft saved");
      }
    }, 4000);

    return () => clearTimeout(timer);
  }, [
    title,
    location,
    content,
    coverImage,
    gallery,
    ratings,
    expenses,
    tips,
    storyId,
    draftKey,
    initialStory,
  ]);

  async function saveStory(intent: "draft" | "submit") {
    setFieldErrors({});

    const payload = {
      title,
      location,
      content,
      coverImage,
      gallery,
      ratings,
      expenses,
      tips,
      intent,
    };

    if (intent === "submit") {
      const parsed = submitStorySchema.safeParse(payload);
      if (!parsed.success) {
        const flat = parsed.error.flatten().fieldErrors;
        const nextErrors: Record<string, string> = {};
        for (const [k, v] of Object.entries(flat)) {
          if (v && v[0]) nextErrors[k] = v[0];
        }
        setFieldErrors(nextErrors);
        toast.error("Please complete all required fields before submitting.");
        return;
      }
    }

    if (intent === "draft") setIsSavingDraft(true);
    else setIsSubmitting(true);

    try {
      const endpoint = storyId ? `/api/stories/${storyId}` : "/api/stories";
      const method = storyId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not save story");
        return;
      }

      if (!storyId && data.story?._id) {
        setStoryId(data.story._id);
      }

      try {
        localStorage.removeItem(draftKey);
      } catch {
        // Ignore
      }

      if (intent === "submit") {
        toast.success(
          data.message || "Story submitted for editorial review!"
        );
        router.push("/dashboard");
        router.refresh();
      } else {
        toast.success("Draft saved to your dashboard");
        setAutoSaveStatus("Draft saved just now");
      }
    } catch {
      toast.error("Network error while saving story");
    } finally {
      setIsSavingDraft(false);
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Notice when editing an already approved live story */}
      {isEditingApproved && (
        <div className="flex gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4 text-indigo-950">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
          <div className="space-y-1">
            <p className="text-sm font-semibold">
              {initialStory?.hasPendingEdit
                ? "You have an update awaiting admin approval"
                : "Editing a published story"}
            </p>
            <p className="text-sm leading-relaxed text-indigo-900/90">
              Your changes will be sent to an admin for review. Until the update
              is approved (or if it is declined), your previous published
              version will remain live on TripLogue.
            </p>
          </div>
        </div>
      )}

      {/* Declined Edit Feedback Banner for Approved Stories */}
      {isEditingApproved && initialStory?.editFeedback && (
        <div className="flex gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div className="space-y-1">
            <p className="text-sm font-semibold">
              Your previous update was declined (original story is still live)
            </p>
            <p className="text-sm leading-relaxed text-rose-800">
              {initialStory.editFeedback}
            </p>
          </div>
        </div>
      )}

      {/* Admin Feedback Banner for Declined Stories */}
      {initialStory?.status === "declined" && initialStory.adminFeedback && (
        <div className="flex gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div className="space-y-1">
            <p className="text-sm font-semibold">
              Changes requested by moderator
            </p>
            <p className="text-sm leading-relaxed text-rose-800">
              {initialStory.adminFeedback}
            </p>
            <p className="text-xs text-rose-700">
              Update your story below and click &ldquo;Submit for Review&rdquo;
              to resubmit.
            </p>
          </div>
        </div>
      )}

      {/* Auto-save indicator */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {autoSaveStatus && (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>{autoSaveStatus}</span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setShowPreview(true)}
          >
            <Eye className="h-4 w-4" />
            Live Preview
          </Button>
          {!isEditingApproved && (
            <Button
              type="button"
              variant="outline"
              onClick={() => saveStory("draft")}
              disabled={isSavingDraft || isSubmitting}
            >
              {isSavingDraft ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Draft
            </Button>
          )}
          <Button
            type="button"
            variant="accent"
            onClick={() => saveStory("submit")}
            disabled={isSavingDraft || isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {isEditingApproved
              ? "Submit Update for Review"
              : initialStory?.status === "declined"
                ? "Resubmit for Review"
                : "Submit for Review"}
          </Button>
        </div>
      </div>

      {/* Section 1: Story Basics & Cover */}
      <Card>
        <CardHeader>
          <CardTitle>1. Story Details &amp; Cover Photo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="title">Story Title *</Label>
              <Input
                id="title"
                placeholder="3 Days in the Clouds: A Budget Trail Through Bandarban"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              {fieldErrors.title && (
                <p className="text-xs text-destructive">{fieldErrors.title}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="location">Destination / Location *</Label>
              <Input
                id="location"
                placeholder="e.g., Bandarban, Sylhet"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              {fieldErrors.location && (
                <p className="text-xs text-destructive">
                  {fieldErrors.location}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Cover Image *</Label>
            <CoverImageUploader value={coverImage} onChange={setCoverImage} />
            {fieldErrors.coverImage && (
              <p className="text-xs text-destructive">
                {fieldErrors.coverImage}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Rich Text Story */}
      <Card>
        <CardHeader>
          <CardTitle>2. Your Travel Journal *</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <TiptapEditor value={content} onChange={setContent} />
          {fieldErrors.content && (
            <p className="text-xs text-destructive">{fieldErrors.content}</p>
          )}
        </CardContent>
      </Card>

      {/* Section 3: Photo Gallery */}
      <Card>
        <CardHeader>
          <CardTitle>3. Photo Gallery (Optional)</CardTitle>
        </CardHeader>
        <CardContent>
          <GalleryUploader items={gallery} onChange={setGallery} />
        </CardContent>
      </Card>

      {/* Section 4: Ratings & Expenses */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>4. Experience Ratings</CardTitle>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-sm font-bold text-amber-800 border border-amber-200">
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
              {overallRating.toFixed(1)} / 5
            </span>
          </CardHeader>
          <CardContent className="space-y-4">
            {RATING_FIELDS.map(({ key, label }) => (
              <div
                key={key}
                className="flex items-center justify-between gap-3"
              >
                <span className="text-sm font-medium">{label}</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((score) => (
                    <button
                      key={score}
                      type="button"
                      onClick={() =>
                        setRatings((prev) => ({ ...prev, [key]: score }))
                      }
                      className="p-0.5 transition-transform hover:scale-110"
                      aria-label={`Rate ${label} ${score} out of 5`}
                    >
                      <Star
                        className={cn(
                          "h-5 w-5",
                          score <= ratings[key]
                            ? "fill-amber-400 text-amber-500"
                            : "text-stone-300"
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>5. Expense Breakdown</CardTitle>
            <span className="inline-flex items-center gap-1.5 font-serif text-lg font-bold text-foreground">
              <Wallet className="h-4 w-4 text-accent" />
              {formatCurrency(totalExpense)}
            </span>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  ["transport", "Transport (৳)"],
                  ["stay", "Stay (৳)"],
                  ["food", "Food (৳)"],
                  ["entryFees", "Entry Fees (৳)"],
                ] as const
              ).map(([field, label]) => (
                <div key={field} className="space-y-1">
                  <Label htmlFor={`exp-${field}`} className="text-xs">
                    {label}
                  </Label>
                  <Input
                    id={`exp-${field}`}
                    type="number"
                    min={0}
                    value={expenses[field]}
                    onChange={(e) =>
                      setExpenses((prev) => ({
                        ...prev,
                        [field]: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                  />
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-1">
              <Label className="text-xs">Budget Tag</Label>
              <div className="grid grid-cols-3 gap-2">
                {BUDGET_CHOICES.map((choice) => (
                  <button
                    key={choice.value}
                    type="button"
                    onClick={() =>
                      setExpenses((prev) => ({
                        ...prev,
                        budgetTag: choice.value,
                      }))
                    }
                    className={cn(
                      "rounded-xl border p-2.5 text-left transition-colors",
                      expenses.budgetTag === choice.value
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:bg-secondary"
                    )}
                  >
                    <p className="text-xs font-semibold">{choice.label}</p>
                    <p
                      className={cn(
                        "mt-0.5 text-[10px]",
                        expenses.budgetTag === choice.value
                          ? "text-primary-foreground/80"
                          : "text-muted-foreground"
                      )}
                    >
                      {choice.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Section 6: Quick Travel Tips */}
      <Card>
        <CardHeader>
          <CardTitle>6. Quick Travel Tips</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="bestSeason">Best Season to Visit</Label>
            <Input
              id="bestSeason"
              placeholder="e.g., October to February for crisp mornings"
              value={tips.bestSeason}
              onChange={(e) =>
                setTips((prev) => ({ ...prev, bestSeason: e.target.value }))
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="transportMode">Recommended Transport Mode</Label>
            <Input
              id="transportMode"
              placeholder="e.g., Night bus from Dhaka + local Chander Gari"
              value={tips.transportMode}
              onChange={(e) =>
                setTips((prev) => ({ ...prev, transportMode: e.target.value }))
              }
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="localRules">Local Rules &amp; Etiquette</Label>
            <Textarea
              id="localRules"
              placeholder="Share permit requirements, dress etiquette, or eco-friendly tips..."
              value={tips.localRules}
              onChange={(e) =>
                setTips((prev) => ({ ...prev, localRules: e.target.value }))
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Live Preview Modal */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-4xl">
          <DialogHeader className="pr-6">
            <DialogTitle>Live Story Preview</DialogTitle>
            <DialogDescription>
              This is how your story will appear to readers once approved and
              published.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-8 py-2">
            <header className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {location && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 font-medium text-foreground">
                    <MapPin className="h-3.5 w-3.5 text-accent" />
                    {location}
                  </span>
                )}
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-3 py-1 font-medium",
                    BUDGET_TAG_META[expenses.budgetTag].badgeClass
                  )}
                >
                  {BUDGET_TAG_META[expenses.budgetTag].label} •{" "}
                  {formatCurrency(totalExpense)}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-semibold text-amber-800">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  {overallRating.toFixed(1)} / 5
                </span>
              </div>

              <h2 className="font-serif text-3xl font-bold leading-tight tracking-tight text-foreground">
                {title || "Untitled Travel Story"}
              </h2>
            </header>

            {coverImage && (
              <div className="overflow-hidden rounded-2xl border bg-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverImage}
                  alt={title || "Cover preview"}
                  className="max-h-[420px] w-full object-cover"
                />
              </div>
            )}

            {content ? (
              <div
                className="prose prose-stone max-w-none prose-headings:font-serif prose-blockquote:border-l-accent"
                dangerouslySetInnerHTML={{ __html: content }}
              />
            ) : (
              <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                Start writing your travel journal to see it previewed here.
              </p>
            )}

            <StoryGallery gallery={gallery} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <RatingBreakdown
                ratings={{ ...ratings, overall: overallRating }}
              />
              <ExpenseTable
                expenses={{ ...expenses, total: totalExpense }}
              />
            </div>

            <TravelTips tips={tips} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
