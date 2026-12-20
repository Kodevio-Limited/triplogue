"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { toast } from "sonner";
import {
  Download,
  MapPin,
  Star,
  Compass,
  Loader2,
  Share2,
  Wallet,
} from "lucide-react";
import type { SerializedStory } from "@/types/story";
import { BUDGET_TAG_META, formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface StoryPosterExportProps {
  story: SerializedStory;
}

export function StoryPosterExport({ story }: StoryPosterExportProps) {
  const posterRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const budgetLabel = BUDGET_TAG_META[story.expenses.budgetTag].label;

  async function handleDownload() {
    if (!posterRef.current) return;
    setIsGenerating(true);

    try {
      const dataUrl = await toPng(posterRef.current, {
        cacheBust: true,
        pixelRatio: 3, // 360x640 * 3 = crisp 1080x1920 9:16 Instagram Story PNG
        backgroundColor: "#141210",
      });

      const link = document.createElement("a");
      link.download = `triplogue-${story.slug}-story-card.png`;
      link.href = dataUrl;
      link.click();
      toast.success("9:16 Story Card downloaded!");
    } catch (error) {
      console.error("Story card export failed:", error);
      toast.error(
        "Could not generate image. Ensure the cover image allows cross-origin access."
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="accent" size="sm" className="gap-2">
          <Share2 className="h-4 w-4" />
          Download Story Card
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Shareable 9:16 Story Card</DialogTitle>
          <DialogDescription>
            Sized for Instagram Stories &amp; Facebook My Day (1080 × 1920 PNG).
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-2">
          {/* 9:16 Poster Canvas (360 x 640 base, exported at 3x = 1080 x 1920) */}
          <div className="overflow-hidden rounded-2xl shadow-2xl ring-1 ring-border">
            <div
              ref={posterRef}
              style={{ width: 320, height: 568 }}
              className="relative flex flex-col justify-between overflow-hidden bg-stone-950 text-white"
            >
              {/* Background Cover Image */}
              {story.coverImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={story.coverImage}
                  alt={story.title}
                  crossOrigin="anonymous"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}

              {/* Editorial Gradient Overlays */}
              <div className="absolute inset-0 bg-gradient-to-b from-stone-950/65 via-stone-950/20 to-stone-950/95" />

              {/* Top Bar: Location + Rating */}
              <div className="relative z-10 flex items-center justify-between p-5">
                {story.location ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                    <MapPin className="h-3.5 w-3.5 text-amber-400" />
                    {story.location}
                  </span>
                ) : (
                  <span />
                )}

                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-stone-950 shadow">
                  <Star className="h-3.5 w-3.5 fill-stone-950 text-stone-950" />
                  {story.ratings.overall.toFixed(1)}
                </span>
              </div>

              {/* Bottom Editorial Content */}
              <div className="relative z-10 space-y-4 p-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium text-stone-100 backdrop-blur-md">
                  <Wallet className="h-3 w-3 text-amber-400" />
                  <span>{budgetLabel}</span>
                  <span className="opacity-50">•</span>
                  <span>{formatCurrency(story.expenses.total)}</span>
                </div>

                <h2 className="font-serif text-2xl font-bold leading-tight tracking-tight text-white">
                  {story.title}
                </h2>

                <p className="text-xs text-stone-300">
                  By{" "}
                  <span className="font-medium text-white">
                    {story.author?.name ?? "TripLogue Traveler"}
                  </span>
                </p>

                <div className="flex items-center justify-between border-t border-white/20 pt-3.5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-400 text-stone-950">
                      <Compass className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-serif text-sm font-semibold tracking-tight">
                      Read on TripLogue
                    </span>
                  </div>
                  <span className="text-[10px] uppercase tracking-widest text-stone-300">
                    Travel Journal
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="accent"
            className="w-full"
            onClick={handleDownload}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            {isGenerating ? "Rendering HD Poster..." : "Download PNG Poster"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
