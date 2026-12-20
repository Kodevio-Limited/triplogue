"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Upload, X, Loader2, ImagePlus, Link as LinkIcon } from "lucide-react";
import type { IGalleryItem } from "@/models/Story";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CoverUploaderProps {
  value: string;
  onChange: (url: string) => void;
}

export function CoverImageUploader({ value, onChange }: CoverUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [showUrlBox, setShowUrlBox] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "triplogue/covers");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Upload failed");
        return;
      }

      onChange(data.url);
      toast.success("Cover image uploaded & compressed");
    } catch {
      toast.error("Failed to upload image");
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function handleApplyUrl() {
    if (!urlInput.trim()) return;
    try {
      new URL(urlInput.trim());
      onChange(urlInput.trim());
      setUrlInput("");
      setShowUrlBox(false);
    } catch {
      toast.error("Please enter a valid image URL");
    }
  }

  return (
    <div className="space-y-3">
      {value ? (
        <div className="relative overflow-hidden rounded-xl border bg-stone-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Story cover preview"
            className="h-56 w-full object-cover sm:h-64"
          />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute right-3 top-3 rounded-full bg-stone-950/75 p-1.5 text-white transition hover:bg-stone-950"
            title="Remove cover image"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-secondary/25 px-6 py-10 text-center">
          <Upload className="h-8 w-8 text-muted-foreground" />
          <p className="mt-2 text-sm font-medium text-foreground">
            Upload a high-resolution cover photo
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Auto-compressed via Cloudinary (JPG, PNG, WebP up to 8 MB)
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => inputRef.current?.click()}
              disabled={isUploading}
            >
              {isUploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ImagePlus className="h-4 w-4" />
              )}
              {isUploading ? "Uploading..." : "Choose File"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowUrlBox((prev) => !prev)}
            >
              <LinkIcon className="h-4 w-4" />
              Paste URL
            </Button>
          </div>

          {showUrlBox && (
            <div className="mt-3 flex w-full max-w-md gap-2">
              <Input
                placeholder="https://res.cloudinary.com/..."
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
              />
              <Button type="button" size="sm" onClick={handleApplyUrl}>
                Use
              </Button>
            </div>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}

interface GalleryUploaderProps {
  items: IGalleryItem[];
  onChange: (items: IGalleryItem[]) => void;
}

export function GalleryUploader({ items, onChange }: GalleryUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function handleFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remainingSlots = 12 - items.length;
    if (remainingSlots <= 0) {
      toast.error("Maximum 12 gallery images allowed");
      return;
    }

    const toUpload = files.slice(0, remainingSlots);
    setIsUploading(true);

    try {
      const uploaded: IGalleryItem[] = [];
      for (const file of toUpload) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", "triplogue/gallery");

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || `Failed to upload ${file.name}`);
          continue;
        }
        uploaded.push({ url: data.url, caption: "" });
      }

      if (uploaded.length > 0) {
        onChange([...items, ...uploaded]);
        toast.success(`Uploaded ${uploaded.length} photo(s)`);
      }
    } catch {
      toast.error("Gallery upload failed");
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function updateCaption(index: number, caption: string) {
    const next = items.map((item, idx) =>
      idx === index ? { ...item, caption } : item
    );
    onChange(next);
  }

  function removeItem(index: number) {
    onChange(items.filter((_, idx) => idx !== index));
  }

  return (
    <div className="space-y-4">
      {items.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {items.map((item, idx) => (
            <div
              key={`${item.url}-${idx}`}
              className="overflow-hidden rounded-xl border bg-card"
            >
              <div className="relative aspect-[16/10] bg-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url}
                  alt={item.caption || `Gallery photo ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  className="absolute right-2 top-2 rounded-full bg-stone-950/75 p-1 text-white hover:bg-stone-950"
                  title="Remove photo"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="p-2.5">
                <Input
                  placeholder="Add a short caption..."
                  value={item.caption ?? ""}
                  onChange={(e) => updateCaption(idx, e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {items.length < 12 && (
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            disabled={isUploading}
          >
            {isUploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4" />
            )}
            {isUploading
              ? "Uploading photos..."
              : `Add Gallery Photos (${items.length}/12)`}
          </Button>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleFilesChange}
            className="hidden"
          />
        </div>
      )}
    </div>
  );
}
