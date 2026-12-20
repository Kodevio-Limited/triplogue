import { ShieldCheck } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Story } from "@/models/Story";
import "@/models/User";
import { serializeStory } from "@/lib/serialize";
import { ModerationQueue } from "@/components/admin/ModerationQueue";

export const dynamic = "force-dynamic";

export default async function AdminModerationPage() {
  await connectDB();

  const docs = await Story.find({ status: { $ne: "draft" } })
    .sort({ updatedAt: -1 })
    .populate("authorId", "name email image")
    .lean();

  const stories = docs.map(serializeStory);

  return (
    <div className="container max-w-5xl space-y-8 py-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Moderation Panel
          </span>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight">
            Story Moderation Queue
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review traveler submissions before they publish to the public
            TripLogue feed.
          </p>
        </div>
      </div>

      <ModerationQueue initialStories={stories} />
    </div>
  );
}
