import Link from "next/link";
import { Compass } from "lucide-react";
import type { SerializedStory } from "@/types/story";
import { StoryCard } from "@/components/stories/StoryCard";

interface RelatedStoriesProps {
  stories: SerializedStory[];
  location?: string;
}

export function RelatedStories({ stories, location }: RelatedStoriesProps) {
  if (!stories || stories.length === 0) return null;

  return (
    <section className="space-y-6 border-t border-border/80 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
            <Compass className="h-3.5 w-3.5" />
            Keep Exploring
          </span>
          <h2 className="mt-1 font-serif text-2xl font-bold tracking-tight sm:text-3xl">
            {location
              ? `More Stories Around ${location} & Similar Budgets`
              : "More Stories You May Like"}
          </h2>
        </div>

        <Link
          href="/"
          className="text-sm font-medium text-accent hover:underline"
        >
          View all stories →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {stories.map((story, idx) => (
          <StoryCard key={story._id} story={story} index={idx} />
        ))}
      </div>
    </section>
  );
}
