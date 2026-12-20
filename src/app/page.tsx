import { Suspense } from "react";
import Link from "next/link";
import { Compass, PenLine, Sparkles } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Story } from "@/models/Story";
import "@/models/User";
import { serializeStory } from "@/lib/serialize";
import { StoryCard } from "@/components/stories/StoryCard";
import { StoryFilters } from "@/components/stories/StoryFilters";
import { Button } from "@/components/ui/button";
import type { SerializedStory } from "@/types/story";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{
    search?: string;
    location?: string;
    budgetTag?: string;
    minRating?: string;
  }>;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getApprovedStories(params: {
  search?: string;
  location?: string;
  budgetTag?: string;
  minRating?: string;
}): Promise<{ stories: SerializedStory[]; dbReady: boolean }> {
  if (!process.env.MONGODB_URI) {
    return { stories: [], dbReady: false };
  }

  try {
    await connectDB();

    const filter: Record<string, unknown> = { status: "approved" };

    if (params.location?.trim()) {
      filter.location = {
        $regex: escapeRegex(params.location.trim()),
        $options: "i",
      };
    }

    if (
      params.budgetTag &&
      ["budget", "mid-range", "luxury"].includes(params.budgetTag)
    ) {
      filter["expenses.budgetTag"] = params.budgetTag;
    }

    const minRating = Number(params.minRating);
    if (!Number.isNaN(minRating) && minRating >= 1 && minRating <= 5) {
      filter["ratings.overall"] = { $gte: minRating };
    }

    if (params.search?.trim()) {
      const regex = {
        $regex: escapeRegex(params.search.trim()),
        $options: "i",
      };
      filter.$or = [{ title: regex }, { location: regex }];
    }

    const docs = await Story.find(filter)
      .sort({ createdAt: -1 })
      .limit(24)
      .populate("authorId", "name image")
      .lean();

    return {
      stories: docs.map(serializeStory),
      dbReady: true,
    };
  } catch (error) {
    console.error("Failed to fetch approved stories:", error);
    return { stories: [], dbReady: false };
  }
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const { stories, dbReady } = await getApprovedStories(params);

  const hasActiveFilter = Boolean(
    params.search || params.location || params.budgetTag || params.minRating
  );

  return (
    <div className="container space-y-10 py-10 sm:py-14">
      {/* Editorial Hero */}
      <section className="mx-auto max-w-3xl space-y-4 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-medium text-amber-800">
          <Sparkles className="h-3.5 w-3.5" />
          Curated Travel Journals &amp; Transparent Budgets
        </span>
        <h1 className="font-serif text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Real journeys, honest costs, and stories worth retelling.
        </h1>
        <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Explore community-vetted travelogues from Bandarban to Cox&apos;s
          Bazar and beyond—complete with real expense tables, multi-category
          ratings, and local tips.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button variant="accent" size="lg" asChild>
            <Link href="/dashboard/new">
              <PenLine className="h-4 w-4" />
              Write Your Story
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href="#stories">Browse Feed</Link>
          </Button>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <section id="stories" className="scroll-mt-20">
        <Suspense fallback={null}>
          <StoryFilters />
        </Suspense>
      </section>

      {/* Editorial Feed */}
      <section>
        {!dbReady ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
            <Compass className="mx-auto h-10 w-10 text-muted-foreground" />
            <h2 className="mt-4 font-serif text-xl font-semibold">
              Connect MongoDB to load stories
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Copy <code>.env.example</code> to <code>.env.local</code> and add
              your <code>MONGODB_URI</code>, Auth.js, and Cloudinary credentials
              to start publishing stories.
            </p>
          </div>
        ) : stories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
            <Compass className="mx-auto h-10 w-10 text-muted-foreground" />
            <h2 className="mt-4 font-serif text-2xl font-semibold">
              {hasActiveFilter
                ? "No stories match these filters"
                : "No published stories yet"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              {hasActiveFilter
                ? "Try broadening your destination, budget tag, or minimum rating."
                : "Be the first traveler to share an approved story and expense guide on TripLogue."}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              {hasActiveFilter ? (
                <Button variant="outline" asChild>
                  <Link href="/">Clear Filters</Link>
                </Button>
              ) : (
                <Button variant="accent" asChild>
                  <Link href="/dashboard/new">Write the First Story</Link>
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {stories.map((story, idx) => (
              <StoryCard key={story._id} story={story} index={idx} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
