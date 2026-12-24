import { z } from "zod";

export const BUDGET_TAG_VALUES = ["budget", "mid-range", "luxury"] as const;
export const STORY_STATUS_VALUES = [
  "draft",
  "pending",
  "approved",
  "declined",
] as const;

const galleryItemSchema = z.object({
  url: z.string().trim().url("Gallery item must have a valid image URL"),
  caption: z
    .string()
    .trim()
    .max(200, "Caption cannot exceed 200 characters")
    .optional()
    .default(""),
});

/**
 * Strict ratings schema used when submitting a story for moderation.
 */
export const storyRatingsSchema = z.object({
  hygiene: z.coerce
    .number()
    .min(1, "Hygiene rating must be between 1 and 5")
    .max(5, "Hygiene rating must be between 1 and 5"),
  safety: z.coerce
    .number()
    .min(1, "Safety rating must be between 1 and 5")
    .max(5, "Safety rating must be between 1 and 5"),
  valueForMoney: z.coerce
    .number()
    .min(1, "Value for money rating must be between 1 and 5")
    .max(5, "Value for money rating must be between 1 and 5"),
  foodQuality: z.coerce
    .number()
    .min(1, "Food quality rating must be between 1 and 5")
    .max(5, "Food quality rating must be between 1 and 5"),
});

/**
 * Lenient ratings schema for auto-saved drafts.
 */
export const draftRatingsSchema = z.object({
  hygiene: z.coerce.number().min(0).max(5).optional().default(0),
  safety: z.coerce.number().min(0).max(5).optional().default(0),
  valueForMoney: z.coerce.number().min(0).max(5).optional().default(0),
  foodQuality: z.coerce.number().min(0).max(5).optional().default(0),
});

export const storyExpensesSchema = z.object({
  transport: z.coerce
    .number()
    .min(0, "Transport expense cannot be negative")
    .max(10_000_000)
    .default(0),
  stay: z.coerce
    .number()
    .min(0, "Stay expense cannot be negative")
    .max(10_000_000)
    .default(0),
  food: z.coerce
    .number()
    .min(0, "Food expense cannot be negative")
    .max(10_000_000)
    .default(0),
  entryFees: z.coerce
    .number()
    .min(0, "Entry fees cannot be negative")
    .max(10_000_000)
    .default(0),
  budgetTag: z.enum(BUDGET_TAG_VALUES, {
    message: "Select a valid budget tag (budget, mid-range, or luxury)",
  }),
});

export const storyTipsSchema = z.object({
  bestSeason: z
    .string()
    .trim()
    .max(200, "Best season note cannot exceed 200 characters")
    .optional()
    .default(""),
  transportMode: z
    .string()
    .trim()
    .max(200, "Transport mode note cannot exceed 200 characters")
    .optional()
    .default(""),
  localRules: z
    .string()
    .trim()
    .max(1000, "Local rules note cannot exceed 1000 characters")
    .optional()
    .default(""),
});

/**
 * Helper to verify that rich-text HTML actually contains meaningful text.
 */
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
}

/**
 * Strict schema for submitting a story to the moderation queue (`status: "pending"`).
 */
export const submitStorySchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters")
    .max(150, "Title cannot exceed 150 characters"),
  location: z
    .string()
    .trim()
    .min(2, "Location is required (e.g., Bandarban, Sylhet)")
    .max(100, "Location cannot exceed 100 characters"),
  content: z
    .string()
    .refine(
      (html) => stripHtml(html).length >= 50,
      "Story content must be at least 50 characters of text"
    ),
  coverImage: z
    .string()
    .trim()
    .url("Please upload a valid cover image before submitting"),
  gallery: z
    .array(galleryItemSchema)
    .max(12, "You can upload up to 12 gallery photos")
    .optional()
    .default([]),
  ratings: storyRatingsSchema,
  expenses: storyExpensesSchema,
  tips: storyTipsSchema.optional().default({
    bestSeason: "",
    transportMode: "",
    localRules: "",
  }),
  intent: z.literal("submit").default("submit"),
});

/**
 * Lenient schema for saving / auto-saving drafts (`status: "draft"`).
 */
export const draftStorySchema = z.object({
  title: z
    .string()
    .trim()
    .max(150, "Title cannot exceed 150 characters")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : "Untitled Story")),
  location: z.string().trim().max(100).optional().default(""),
  content: z.string().optional().default(""),
  coverImage: z
    .string()
    .trim()
    .url("Invalid cover image URL")
    .or(z.literal(""))
    .optional()
    .default(""),
  gallery: z.array(galleryItemSchema).max(12).optional().default([]),
  ratings: draftRatingsSchema.optional().default({
    hygiene: 0,
    safety: 0,
    valueForMoney: 0,
    foodQuality: 0,
  }),
  expenses: storyExpensesSchema
    .partial()
    .optional()
    .default({
      transport: 0,
      stay: 0,
      food: 0,
      entryFees: 0,
      budgetTag: "mid-range",
    }),
  tips: storyTipsSchema.optional().default({
    bestSeason: "",
    transportMode: "",
    localRules: "",
  }),
  intent: z.literal("draft").default("draft"),
});

/**
 * Discriminated union used by POST /api/stories and PATCH /api/stories/[id].
 */
export const storyPayloadSchema = z.discriminatedUnion("intent", [
  submitStorySchema,
  draftStorySchema,
]);

/**
 * Query parameter schema for public story discovery & filtering.
 */
export const storyFilterSchema = z.object({
  search: z.string().trim().max(100).optional(),
  location: z.string().trim().max(100).optional(),
  budgetTag: z.enum(BUDGET_TAG_VALUES).optional(),
  minRating: z.coerce.number().min(1).max(5).optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(12),
});

export const createCommentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(2, "Comment must be at least 2 characters")
    .max(1000, "Comment cannot exceed 1000 characters"),
});

export type SubmitStoryInput = z.infer<typeof submitStorySchema>;
export type DraftStoryInput = z.infer<typeof draftStorySchema>;
export type StoryPayloadInput = z.infer<typeof storyPayloadSchema>;
export type StoryFilterInput = z.infer<typeof storyFilterSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
