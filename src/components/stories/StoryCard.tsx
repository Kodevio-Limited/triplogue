"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Star, Clock, Wallet } from "lucide-react";
import type { SerializedStory } from "@/types/story";
import {
  BUDGET_TAG_META,
  cn,
  formatCurrency,
  formatDate,
  getExcerpt,
  getReadingTime,
} from "@/lib/utils";

interface StoryCardProps {
  story: SerializedStory;
  index?: number;
}

export function StoryCard({ story, index = 0 }: StoryCardProps) {
  const budgetMeta = BUDGET_TAG_META[story.expenses.budgetTag];
  const readingTime = getReadingTime(story.content);

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
    >
      <Link href={`/stories/${story.slug}`} className="flex flex-1 flex-col">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-200">
          {story.coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={story.coverImage}
              alt={story.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-stone-200 text-stone-400">
              No cover image
            </div>
          )}

          {/* Top badges */}
          <div className="absolute left-3 top-3 flex items-center gap-2">
            {story.location && (
              <span className="inline-flex items-center gap-1 rounded-full bg-stone-950/70 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                <MapPin className="h-3 w-3 text-amber-400" />
                {story.location}
              </span>
            )}
          </div>

          <div className="absolute right-3 top-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-stone-900 shadow-sm">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {story.ratings.overall.toFixed(1)}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="mb-2.5 flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                budgetMeta.badgeClass
              )}
            >
              {budgetMeta.label}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <Wallet className="h-3.5 w-3.5" />
              {formatCurrency(story.expenses.total)}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              {readingTime} min read
            </span>
          </div>

          <h2 className="font-serif text-xl font-semibold leading-snug tracking-tight text-foreground transition-colors group-hover:text-accent">
            {story.title}
          </h2>

          <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
            {getExcerpt(story.content, 130)}
          </p>

          <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3.5 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary font-semibold text-foreground">
                {story.author?.name?.[0]?.toUpperCase() ?? "T"}
              </div>
              <span className="font-medium text-foreground">
                {story.author?.name ?? "Traveler"}
              </span>
            </div>
            <time dateTime={story.createdAt}>{formatDate(story.createdAt)}</time>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
