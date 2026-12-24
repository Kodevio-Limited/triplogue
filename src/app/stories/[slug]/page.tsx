import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, MapPin, Star } from "lucide-react";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Story } from "@/models/Story";
import { Comment } from "@/models/Comment";
import { User } from "@/models/User";
import { serializeComment, serializeStory } from "@/lib/serialize";
import { sanitizeRichText } from "@/lib/sanitize";
import {
  BUDGET_TAG_META,
  cn,
  formatCurrency,
  formatDate,
  getExcerpt,
  getReadingTime,
} from "@/lib/utils";
import { RatingBreakdown } from "@/components/stories/RatingBreakdown";
import { ExpenseTable } from "@/components/stories/ExpenseTable";
import { TravelTips } from "@/components/stories/TravelTips";
import { StoryGallery } from "@/components/stories/StoryGallery";
import { StoryPosterExport } from "@/components/stories/StoryPosterExport";
import { ShareStoryModal } from "@/components/stories/ShareStoryModal";
import { StoryEngagementBar } from "@/components/stories/StoryEngagementBar";
import { StoryComments } from "@/components/stories/StoryComments";
import { RelatedStories } from "@/components/stories/RelatedStories";

export const dynamic = "force-dynamic";

interface StoryDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: StoryDetailPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    await connectDB();
    const doc = await Story.findOne({ slug, status: "approved" })
      .populate("authorId", "name")
      .lean();

    if (!doc) {
      return { title: "Story Not Found" };
    }

    const story = serializeStory(doc);
    const appUrl = (
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    ).replace(/\/$/, "");
    const storyUrl = `${appUrl}/stories/${story.slug}`;
    const description =
      getExcerpt(story.content, 160) ||
      `Travel story from ${story.location} with honest ratings and expense breakdown on TripLogue.`;

    return {
      title: story.title,
      description,
      openGraph: {
        title: story.title,
        description,
        type: "article",
        url: storyUrl,
        siteName: "TripLogue",
        publishedTime: story.createdAt,
        authors: story.author?.name ? [story.author.name] : undefined,
        images: story.coverImage
          ? [
              {
                url: story.coverImage,
                width: 1200,
                height: 630,
                alt: story.title,
              },
            ]
          : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title: story.title,
        description,
        images: story.coverImage ? [story.coverImage] : undefined,
      },
    };
  } catch {
    return { title: "Travel Story" };
  }
}

export default async function StoryDetailPage({
  params,
}: StoryDetailPageProps) {
  const { slug } = await params;

  await connectDB();
  const doc = await Story.findOne({ slug, status: "approved" })
    .populate("authorId", "name image")
    .lean();

  if (!doc) {
    notFound();
  }

  const story = serializeStory(doc);
  const session = await auth();
  const currentUserId = session?.user?.id;

  const [commentDocs, currentUserDoc, relatedDocs] = await Promise.all([
    Comment.find({ storyId: doc._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate("authorId", "name image")
      .lean(),
    currentUserId
      ? User.findById(currentUserId).select("savedStories").lean()
      : Promise.resolve(null),
    Story.find({
      status: "approved",
      _id: { $ne: doc._id },
      $or: [
        ...(story.location
          ? [
              {
                location: {
                  $regex: story.location.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                  $options: "i",
                },
              },
            ]
          : []),
        { "expenses.budgetTag": story.expenses.budgetTag },
      ],
    })
      .sort({ "ratings.overall": -1, createdAt: -1 })
      .limit(3)
      .populate("authorId", "name image")
      .lean(),
  ]);

  let finalRelatedDocs = relatedDocs;
  if (finalRelatedDocs.length < 3) {
    const excludeIds = [doc._id, ...finalRelatedDocs.map((d) => d._id)];
    const fallbackDocs = await Story.find({
      status: "approved",
      _id: { $nin: excludeIds },
    })
      .sort({ createdAt: -1 })
      .limit(3 - finalRelatedDocs.length)
      .populate("authorId", "name image")
      .lean();
    finalRelatedDocs = [...finalRelatedDocs, ...fallbackDocs];
  }

  const initialLiked = Boolean(
    currentUserId &&
      Array.isArray(doc.likes) &&
      doc.likes.some((uid) => String(uid) === currentUserId)
  );
  const initialSaved = Boolean(
    currentUserDoc &&
      Array.isArray(currentUserDoc.savedStories) &&
      currentUserDoc.savedStories.some((sid) => String(sid) === story._id)
  );

  const comments = commentDocs.map(serializeComment);
  const relatedStories = finalRelatedDocs.map(serializeStory);

  const safeHtml = sanitizeRichText(story.content);
  const budgetMeta = BUDGET_TAG_META[story.expenses.budgetTag];
  const readingTime = getReadingTime(story.content);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  return (
    <article className="container max-w-4xl space-y-10 py-8 sm:py-12">
      {/* Top Breadcrumb + Share & Poster Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Stories
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <ShareStoryModal
            story={story}
            appUrl={appUrl}
            triggerVariant="outline"
          />
          <StoryPosterExport story={story} />
        </div>
      </div>

      {/* Editorial Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          {story.location && (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 font-medium text-foreground">
              <MapPin className="h-3.5 w-3.5 text-accent" />
              {story.location}
            </span>
          )}
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-3 py-1 font-medium",
              budgetMeta.badgeClass
            )}
          >
            {budgetMeta.label} • {formatCurrency(story.expenses.total)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-800 border border-amber-200/80">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
            {story.ratings.overall.toFixed(1)} / 5
          </span>
        </div>

        <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
          {story.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 border-y border-border/70 py-3.5 text-sm text-muted-foreground">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {story.author?.name?.[0]?.toUpperCase() ?? "T"}
            </div>
            <span className="font-medium text-foreground">
              {story.author?.name ?? "Traveler"}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4" />
            {formatDate(story.createdAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            {readingTime} min read
          </span>
        </div>
      </header>

      {/* Cover Photo */}
      {story.coverImage && (
        <figure className="overflow-hidden rounded-2xl border border-border/80 bg-stone-200 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={story.coverImage}
            alt={story.title}
            className="max-h-[540px] w-full object-cover"
          />
        </figure>
      )}

      {/* Rich Text Story Body */}
      <div
        className="prose prose-stone max-w-none prose-headings:font-serif prose-headings:tracking-tight prose-a:text-accent prose-blockquote:border-l-accent prose-blockquote:text-muted-foreground sm:prose-lg"
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />

      {/* Photo Gallery */}
      <StoryGallery gallery={story.gallery} />

      {/* Ratings & Expenses */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RatingBreakdown ratings={story.ratings} />
        <ExpenseTable expenses={story.expenses} />
      </div>

      {/* Quick Travel Tips */}
      <TravelTips tips={story.tips} />

      {/* Like / Helpful & Bookmark Bar */}
      <StoryEngagementBar
        storyId={story._id}
        initialLiked={initialLiked}
        initialLikesCount={story.likesCount}
        initialSaved={initialSaved}
        commentsCount={comments.length}
        isSignedIn={Boolean(currentUserId)}
      />

      {/* Comments & Traveler Q&A */}
      <StoryComments
        storyId={story._id}
        storyAuthorId={story.authorId}
        initialComments={comments}
        currentUserId={currentUserId}
        isAdmin={session?.user?.role === "admin"}
      />

      {/* Related Stories */}
      <RelatedStories stories={relatedStories} location={story.location} />
    </article>
  );
}
