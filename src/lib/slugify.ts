import { Story } from "@/models/Story";

export function toSlug(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return base.slice(0, 80) || "travel-story";
}

export async function generateUniqueSlug(
  title: string,
  excludeId?: string
): Promise<string> {
  const base = toSlug(title);
  let candidate = base;
  let attempts = 0;

  while (attempts < 10) {
    const query: Record<string, unknown> = { slug: candidate };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await Story.exists(query);
    if (!existing) {
      return candidate;
    }
    const suffix = Math.random().toString(36).slice(2, 7);
    candidate = `${base}-${suffix}`;
    attempts++;
  }

  return `${base}-${Date.now().toString(36)}`;
}
