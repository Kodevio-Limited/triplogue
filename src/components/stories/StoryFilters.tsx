"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, MapPin, Star, RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const BUDGET_OPTIONS = [
  { value: "", label: "All Budgets" },
  { value: "budget", label: "Budget" },
  { value: "mid-range", label: "Mid-Range" },
  { value: "luxury", label: "Luxury" },
] as const;

const RATING_OPTIONS = [
  { value: "", label: "Any Rating" },
  { value: "3", label: "3.0+" },
  { value: "4", label: "4.0+" },
  { value: "4.5", label: "4.5+" },
] as const;

export function StoryFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [location, setLocation] = useState(searchParams.get("location") ?? "");
  const [budgetTag, setBudgetTag] = useState(
    searchParams.get("budgetTag") ?? ""
  );
  const [minRating, setMinRating] = useState(
    searchParams.get("minRating") ?? ""
  );

  const hasFilters = Boolean(search || location || budgetTag || minRating);

  function applyFilters(overrides?: {
    search?: string;
    location?: string;
    budgetTag?: string;
    minRating?: string;
  }) {
    const next = {
      search: overrides?.search ?? search,
      location: overrides?.location ?? location,
      budgetTag: overrides?.budgetTag ?? budgetTag,
      minRating: overrides?.minRating ?? minRating,
    };

    const params = new URLSearchParams();
    if (next.search.trim()) params.set("search", next.search.trim());
    if (next.location.trim()) params.set("location", next.location.trim());
    if (next.budgetTag) params.set("budgetTag", next.budgetTag);
    if (next.minRating) params.set("minRating", next.minRating);

    startTransition(() => {
      const qs = params.toString();
      router.push(qs ? `/?${qs}` : "/");
    });
  }

  function handleReset() {
    setSearch("");
    setLocation("");
    setBudgetTag("");
    setMinRating("");
    startTransition(() => {
      router.push("/");
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    applyFilters();
  }

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search stories by title or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="relative sm:col-span-4">
            <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Destination (e.g., Bandarban, Sylhet)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex gap-2 sm:col-span-3">
            <Button
              type="submit"
              variant="accent"
              className="flex-1"
              disabled={isPending}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filter
            </Button>
            {hasFilters && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleReset}
                title="Reset filters"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3.5">
          {/* Budget Tag chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-muted-foreground">
              Budget:
            </span>
            {BUDGET_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setBudgetTag(opt.value);
                  applyFilters({ budgetTag: opt.value });
                }}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  budgetTag === opt.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Min Rating chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <Star className="h-3.5 w-3.5 text-amber-500" />
              Min Rating:
            </span>
            {RATING_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setMinRating(opt.value);
                  applyFilters({ minRating: opt.value });
                }}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  minRating === opt.value
                    ? "border-amber-500 bg-amber-500 text-white"
                    : "border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}
