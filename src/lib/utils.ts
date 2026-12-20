import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { BudgetTag, StoryStatus } from "@/models/Story";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `৳${Math.round(safe).toLocaleString("en-US")}`;
}

export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getExcerpt(html: string, maxLength = 150): string {
  const plain = stripHtml(html);
  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength).trimEnd()}...`;
}

export function getReadingTime(html: string): number {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export const BUDGET_TAG_META: Record<
  BudgetTag,
  { label: string; badgeClass: string }
> = {
  budget: {
    label: "Budget",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  "mid-range": {
    label: "Mid-Range",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  luxury: {
    label: "Luxury",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
};

export const STORY_STATUS_META: Record<
  StoryStatus,
  { label: string; badgeClass: string }
> = {
  draft: {
    label: "Draft",
    badgeClass: "bg-stone-100 text-stone-700 border-stone-200",
  },
  pending: {
    label: "Pending Review",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  approved: {
    label: "Approved",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  declined: {
    label: "Declined",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
};
