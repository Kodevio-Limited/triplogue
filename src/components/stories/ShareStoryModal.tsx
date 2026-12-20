"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Share2,
  Copy,
  Check,
  MapPin,
  Star,
  ExternalLink,
} from "lucide-react";
import type { SerializedStory } from "@/types/story";
import { formatCurrency, getExcerpt } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ShareStoryModalProps {
  story: SerializedStory;
  appUrl?: string;
  triggerVariant?: "default" | "outline" | "secondary" | "accent" | "ghost";
  triggerSize?: "default" | "sm" | "lg";
}

export function ShareStoryModal({
  story,
  appUrl,
  triggerVariant = "secondary",
  triggerSize = "sm",
}: ShareStoryModalProps) {
  const [copied, setCopied] = useState(false);

  const baseUrl = (
    appUrl ||
    (typeof window !== "undefined" ? window.location.origin : "") ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");

  const storyUrl = `${baseUrl}/stories/${story.slug}`;
  const isLocalhost =
    baseUrl.includes("localhost") || baseUrl.includes("127.0.0.1");
  const shareText = `${story.title}${story.location ? ` (${story.location})` : ""} — ★ ${story.ratings.overall.toFixed(1)}/5 • Budget: ${formatCurrency(story.expenses.total)}`;
  const fullCaption = `${shareText}\n\n${getExcerpt(story.content, 160)}\n\nRead full story: ${storyUrl}`;

  function openPopup(url: string) {
    window.open(url, "_blank", "noopener,noreferrer,width=640,height=640");
  }

  async function copyCaptionAndNotify(platformName: string) {
    try {
      await navigator.clipboard.writeText(fullCaption);
      toast.success(
        `Caption & link copied! Press Ctrl+V in ${platformName} to paste.`
      );
    } catch {
      // Clipboard not available
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(storyUrl);
      setCopied(true);
      toast.success("Story link copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  }

  async function handleCopyCaption() {
    try {
      await navigator.clipboard.writeText(fullCaption);
      toast.success("Caption & link copied to clipboard!");
    } catch {
      toast.error("Could not copy caption");
    }
  }

  async function handleInstagramShare() {
    const caption = `${shareText}\n\n${getExcerpt(story.content, 180)}\n\nRead full story: ${storyUrl}\n\n#TripLogue #TravelStories ${story.location ? `#${story.location.replace(/[^a-zA-Z0-9]/g, "")}` : ""}`;
    try {
      await navigator.clipboard.writeText(caption);
      toast.success("Caption & link copied! Paste it into your Instagram post.");
    } catch {
      toast.info("Opening Instagram...");
    }
    window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
  }

  async function handleNativeShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: story.title,
          text: shareText,
          url: storyUrl,
        });
      } catch {
        // User cancelled native share sheet
      }
    }
  }

  const platforms = [
    {
      name: "Facebook",
      color: "bg-[#1877F2] hover:bg-[#166FE5] text-white",
      onClick: async () => {
        await copyCaptionAndNotify("Facebook");
        openPopup(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(storyUrl)}&quote=${encodeURIComponent(fullCaption)}`
        );
      },
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.1 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94z" />
        </svg>
      ),
    },
    {
      name: "Instagram",
      color:
        "bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] hover:opacity-90 text-white",
      onClick: handleInstagramShare,
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.43.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.43.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.43-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.43-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.88 5.88 0 0 0-2.12 1.38A5.88 5.88 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.79.72 1.46 1.38 2.12a5.88 5.88 0 0 0 2.12 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.88 5.88 0 0 0 2.12-1.38 5.88 5.88 0 0 0 1.38-2.12c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.38-2.12A5.88 5.88 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm7.85-10.4a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0z" />
        </svg>
      ),
    },
    {
      name: "LinkedIn",
      color: "bg-[#0A66C2] hover:bg-[#0958A8] text-white",
      onClick: async () => {
        await copyCaptionAndNotify("LinkedIn");
        openPopup(
          `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(storyUrl)}`
        );
      },
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      ),
    },
    {
      name: "WhatsApp",
      color: "bg-[#25D366] hover:bg-[#20BD5A] text-white",
      onClick: () =>
        openPopup(
          `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${storyUrl}`)}`
        ),
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.07c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.93-4.37-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36h.56c.18 0 .42-.07.66.5.24.58.82 2.01.9 2.16.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.28 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.14.48.22.55.34.07.12.07.7-.17 1.38z" />
        </svg>
      ),
    },
    {
      name: "X (Twitter)",
      color: "bg-stone-900 hover:bg-stone-800 text-white",
      onClick: () =>
        openPopup(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(storyUrl)}&hashtags=TripLogue,TravelStories`
        ),
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      name: "Telegram",
      color: "bg-[#229ED9] hover:bg-[#1E8EC3] text-white",
      onClick: () =>
        openPopup(
          `https://t.me/share/url?url=${encodeURIComponent(storyUrl)}&text=${encodeURIComponent(shareText)}`
        ),
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
        </svg>
      ),
    },
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant={triggerVariant} size={triggerSize}>
          <Share2 className="h-3.5 w-3.5" />
          Share
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader className="pr-6">
          <DialogTitle>Share This Travel Story</DialogTitle>
          <DialogDescription>
            Share directly to your social media profile or copy the link.
          </DialogDescription>
        </DialogHeader>

        {/* Mini Story Preview */}
        <div className="flex w-full min-w-0 items-center gap-3 rounded-xl border bg-background p-3">
          {story.coverImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={story.coverImage}
              alt={story.title}
              className="h-14 w-16 shrink-0 rounded-lg object-cover sm:w-20"
            />
          )}
          <div className="min-w-0 flex-1 space-y-1">
            <p className="line-clamp-2 break-words font-serif text-sm font-semibold leading-snug text-foreground">
              {story.title}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
              {story.location && (
                <span className="inline-flex items-center gap-0.5">
                  <MapPin className="h-3 w-3 shrink-0 text-accent" />
                  <span className="truncate">{story.location}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-0.5 font-medium text-amber-700">
                <Star className="h-3 w-3 shrink-0 fill-amber-400 text-amber-500" />
                {story.ratings.overall.toFixed(1)}
              </span>
              <span>• {formatCurrency(story.expenses.total)}</span>
            </div>
          </div>
        </div>

        {/* Social Platform Grid */}
        <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5">
          {platforms.map((platform) => (
            <button
              key={platform.name}
              type="button"
              onClick={platform.onClick}
              className={`flex w-full min-w-0 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium shadow-sm transition-all ${platform.color}`}
            >
              {platform.icon}
              <span className="truncate">{platform.name}</span>
            </button>
          ))}
        </div>

        {/* Copy Direct Link & Caption */}
        <div className="w-full min-w-0 space-y-2 border-t pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground">
              Or copy story link / caption
            </p>
            <button
              type="button"
              onClick={handleCopyCaption}
              className="text-xs font-medium text-accent hover:underline"
            >
              Copy Caption + Link
            </button>
          </div>
          <div className="flex w-full min-w-0 gap-2">
            <Input
              readOnly
              value={storyUrl}
              className="h-9 min-w-0 flex-1 bg-secondary/40 text-xs"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyLink}
              className="shrink-0"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          {isLocalhost && (
            <p className="break-words text-[11px] leading-relaxed text-amber-700">
              Note: Facebook &amp; LinkedIn ignore <code>localhost</code> links
              for auto-preview. Your caption &amp; link are auto-copied—just
              press <strong>Ctrl+V</strong>, and once deployed to a live domain
              link previews will attach automatically.
            </p>
          )}
        </div>

        {typeof navigator !== "undefined" && "share" in navigator && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleNativeShare}
            className="w-full text-xs text-muted-foreground"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            More sharing options
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
