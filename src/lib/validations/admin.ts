import { z } from "zod";

export const moderateStorySchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("approve"),
    adminFeedback: z.string().trim().max(1000).optional().default(""),
  }),
  z.object({
    action: z.literal("decline"),
    adminFeedback: z
      .string()
      .trim()
      .min(
        10,
        "Please provide clear feedback (at least 10 characters) explaining why the story was declined"
      )
      .max(1000, "Feedback cannot exceed 1000 characters"),
  }),
]);

export type ModerateStoryInput = z.infer<typeof moderateStorySchema>;
