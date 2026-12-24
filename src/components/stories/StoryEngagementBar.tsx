"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Heart, Bookmark, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface StoryEngagementBarProps {
  storyId: string;
  initialLiked: boolean;
  initialLikesCount: number;
  initialSaved: boolean;
  commentsCount: number;
  isSignedIn: boolean;
}

export function StoryEngagementBar({
  storyId,
  initialLiked,
  initialLikesCount,
  initialSaved,
  commentsCount,
  isSignedIn,
}: StoryEngagementBarProps) {
  const router = useRouter();
  const [liked, setLiked] = useState(initialLiked);
  const [likesCount, setLikesCount] = useState(initialLikesCount);
  const [saved, setSaved] = useState(initialSaved);
  const [busyLike, setBusyLike] = useState(false);
  const [busySave, setBusySave] = useState(false);

  async function handleToggleLike() {
    if (!isSignedIn) {
      toast.info("Please sign in to mark stories as helpful.");
      router.push("/login");
      return;
    }

    setBusyLike(true);
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikesCount((c) => Math.max(0, c + (nextLiked ? 1 : -1)));

    try {
      const res = await fetch(`/api/stories/${storyId}/like`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setLiked(!nextLiked);
        setLikesCount(initialLikesCount);
        toast.error(data.error || "Could not update like");
        return;
      }
      setLiked(data.liked);
      setLikesCount(data.likesCount);
    } catch {
      setLiked(!nextLiked);
      setLikesCount(initialLikesCount);
      toast.error("Network error");
    } finally {
      setBusyLike(false);
    }
  }

  async function handleToggleSave() {
    if (!isSignedIn) {
      toast.info("Please sign in to save trips for later.");
      router.push("/login");
      return;
    }

    setBusySave(true);
    const nextSaved = !saved;
    setSaved(nextSaved);

    try {
      const res = await fetch(`/api/stories/${storyId}/bookmark`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setSaved(!nextSaved);
        toast.error(data.error || "Could not update saved trips");
        return;
      }
      setSaved(data.saved);
      toast.success(
        data.saved
          ? "Saved to your Dashboard!"
          : "Removed from Saved Trips"
      );
    } catch {
      setSaved(!nextSaved);
      toast.error("Network error");
    } finally {
      setBusySave(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card px-5 py-3.5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          type="button"
          variant={liked ? "default" : "outline"}
          size="sm"
          onClick={handleToggleLike}
          disabled={busyLike}
          className={cn(
            liked &&
              "border-rose-600 bg-rose-600 text-white hover:bg-rose-700"
          )}
        >
          <Heart className={cn("h-4 w-4", liked && "fill-current")} />
          <span>Helpful</span>
          <span className="ml-0.5 rounded-full bg-black/10 px-1.5 py-0.2 text-xs tabular-nums">
            {likesCount}
          </span>
        </Button>

        <Button
          type="button"
          variant={saved ? "default" : "outline"}
          size="sm"
          onClick={handleToggleSave}
          disabled={busySave}
        >
          <Bookmark className={cn("h-4 w-4", saved && "fill-current")} />
          {saved ? "Saved" : "Save Trip"}
        </Button>
      </div>

      <a
        href="#comments"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <MessageCircle className="h-4 w-4 text-accent" />
        <span>
          {commentsCount} {commentsCount === 1 ? "Comment" : "Comments & Q&A"}
        </span>
      </a>
    </div>
  );
}
