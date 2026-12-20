import { Star, Shield, Sparkles, Utensils, Coins } from "lucide-react";
import type { IStoryRatings } from "@/models/Story";

interface RatingBreakdownProps {
  ratings: IStoryRatings;
}

const CATEGORIES = [
  { key: "hygiene", label: "Hygiene & Cleanliness", icon: Sparkles },
  { key: "safety", label: "Safety", icon: Shield },
  { key: "valueForMoney", label: "Value for Money", icon: Coins },
  { key: "foodQuality", label: "Food Quality", icon: Utensils },
] as const;

export function RatingBreakdown({ ratings }: RatingBreakdownProps) {
  return (
    <section className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-4">
        <div>
          <h3 className="font-serif text-xl font-semibold">
            Traveler Ratings
          </h3>
          <p className="text-xs text-muted-foreground">
            Multi-category experience breakdown (1–5 scale)
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3.5 py-2 text-amber-900 border border-amber-200/80">
          <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
          <span className="text-2xl font-bold leading-none">
            {ratings.overall.toFixed(1)}
          </span>
          <span className="text-xs text-amber-700">/ 5</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {CATEGORIES.map(({ key, label, icon: Icon }) => {
          const score = ratings[key] ?? 0;
          const pct = Math.min(100, Math.max(0, (score / 5) * 100));

          return (
            <div key={key} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <Icon className="h-4 w-4 text-accent" />
                  {label}
                </span>
                <span className="font-semibold text-foreground">
                  {score.toFixed(1)}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
