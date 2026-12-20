import { Skeleton } from "@/components/ui/skeleton";

export default function StoryDetailLoading() {
  return (
    <div className="container max-w-4xl space-y-8 py-10">
      <Skeleton className="h-8 w-40" />
      <div className="space-y-4">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
      <Skeleton className="aspect-[16/9] w-full rounded-2xl" />
      <div className="space-y-3">
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-4/5" />
      </div>
    </div>
  );
}
