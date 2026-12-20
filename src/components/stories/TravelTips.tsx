import { Calendar, Compass, Info } from "lucide-react";
import type { IStoryTips } from "@/models/Story";

interface TravelTipsProps {
  tips: IStoryTips;
}

export function TravelTips({ tips }: TravelTipsProps) {
  const hasAny =
    Boolean(tips.bestSeason) ||
    Boolean(tips.transportMode) ||
    Boolean(tips.localRules);

  if (!hasAny) return null;

  return (
    <section className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
      <h3 className="font-serif text-xl font-semibold">Quick Travel Tips</h3>
      <p className="mt-0.5 text-xs text-muted-foreground">
        Practical notes before you go
      </p>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {tips.bestSeason && (
          <div className="rounded-xl border border-border/60 bg-background p-4">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
              <Calendar className="h-3.5 w-3.5" />
              Best Season
            </div>
            <p className="text-sm leading-relaxed text-foreground">
              {tips.bestSeason}
            </p>
          </div>
        )}

        {tips.transportMode && (
          <div className="rounded-xl border border-border/60 bg-background p-4">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
              <Compass className="h-3.5 w-3.5" />
              Getting Around
            </div>
            <p className="text-sm leading-relaxed text-foreground">
              {tips.transportMode}
            </p>
          </div>
        )}

        {tips.localRules && (
          <div className="rounded-xl border border-border/60 bg-background p-4 sm:col-span-1">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
              <Info className="h-3.5 w-3.5" />
              Local Rules & Etiquette
            </div>
            <p className="text-sm leading-relaxed text-foreground">
              {tips.localRules}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
