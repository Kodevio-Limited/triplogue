import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StoryForm } from "@/components/editor/StoryForm";

export default function NewStoryPage() {
  return (
    <div className="container max-w-4xl space-y-6 py-10">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight">
          Write a Travel Story
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Share your journey, honest ratings, and expense breakdown. Drafts
          auto-save as you write.
        </p>
      </div>

      <StoryForm />
    </div>
  );
}
