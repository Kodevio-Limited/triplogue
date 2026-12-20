"use client";

import { useState } from "react";
import type { IGalleryItem } from "@/models/Story";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

interface StoryGalleryProps {
  gallery: IGalleryItem[];
}

export function StoryGallery({ gallery }: StoryGalleryProps) {
  const [selected, setSelected] = useState<IGalleryItem | null>(null);

  if (!gallery || gallery.length === 0) return null;

  return (
    <section className="space-y-4">
      <div>
        <h3 className="font-serif text-2xl font-semibold">Photo Journal</h3>
        <p className="text-sm text-muted-foreground">
          Click any photograph to view full size
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {gallery.map((item, idx) => (
          <button
            key={`${item.url}-${idx}`}
            type="button"
            onClick={() => setSelected(item)}
            className="group overflow-hidden rounded-xl border border-border/80 bg-card text-left shadow-sm transition-all hover:shadow-md"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-stone-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.caption || `Travel photo ${idx + 1}`}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            </div>
            {item.caption && (
              <p className="px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                {item.caption}
              </p>
            )}
          </button>
        ))}
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-4xl overflow-hidden p-2">
          <DialogTitle className="sr-only">
            {selected?.caption || "Story photo"}
          </DialogTitle>
          {selected && (
            <div className="space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selected.url}
                alt={selected.caption || "Travel photo"}
                className="max-h-[75vh] w-full rounded-xl object-contain bg-stone-950"
              />
              {selected.caption && (
                <p className="px-3 pb-2 text-center text-sm text-muted-foreground">
                  {selected.caption}
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
