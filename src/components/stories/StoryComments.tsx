"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { MessageCircle, Send, Trash2, Loader2 } from "lucide-react";
import type { SerializedComment } from "@/types/story";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface StoryCommentsProps {
  storyId: string;
  storyAuthorId: string;
  initialComments: SerializedComment[];
  currentUserId?: string;
  isAdmin?: boolean;
}

export function StoryComments({
  storyId,
  storyAuthorId,
  initialComments,
  currentUserId,
  isAdmin = false,
}: StoryCommentsProps) {
  const [comments, setComments] =
    useState<SerializedComment[]>(initialComments);
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = content.trim();
    if (trimmed.length < 2) {
      toast.error("Please write at least 2 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/stories/${storyId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not post comment");
        return;
      }

      setComments((prev) => [data.comment, ...prev]);
      setContent("");
      toast.success("Comment posted!");
    } catch {
      toast.error("Network error while posting comment");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(commentId: string) {
    setDeletingId(commentId);
    try {
      const res = await fetch(
        `/api/stories/${storyId}/comments/${commentId}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || "Failed to delete comment");
        return;
      }
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      toast.success("Comment deleted");
    } catch {
      toast.error("Network error");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section
      id="comments"
      className="scroll-mt-24 space-y-6 rounded-2xl border border-border/80 bg-card p-6 shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-border/60 pb-4">
        <div>
          <h3 className="flex items-center gap-2 font-serif text-2xl font-semibold">
            <MessageCircle className="h-5 w-5 text-accent" />
            Comments &amp; Traveler Q&amp;A
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Ask about routes, hotels, current costs, or share your own tips.
          </p>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-foreground">
          {comments.length}
        </span>
      </div>

      {/* Comment Input */}
      {currentUserId ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <Textarea
            rows={3}
            placeholder="Ask the author a question or leave a helpful note..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={1000}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {content.length} / 1000
            </span>
            <Button
              type="submit"
              variant="accent"
              size="sm"
              disabled={isSubmitting || content.trim().length < 2}
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Post Comment
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed bg-background p-4 text-sm">
          <span className="text-muted-foreground">
            Sign in to ask questions or join the conversation.
          </span>
          <Button variant="outline" size="sm" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      )}

      {/* Comment List */}
      {comments.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No comments yet. Be the first to ask a question!
        </p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => {
            const isAuthor = comment.authorId === storyAuthorId;
            const canDelete =
              Boolean(currentUserId) &&
              (currentUserId === comment.authorId ||
                currentUserId === storyAuthorId ||
                isAdmin);

            return (
              <div
                key={comment._id}
                className="rounded-xl border border-border/60 bg-background p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-foreground">
                      {comment.author?.name?.[0]?.toUpperCase() ?? "T"}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {comment.author?.name ?? "Traveler"}
                        </span>
                        {isAuthor && (
                          <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
                            Author
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {formatDate(comment.createdAt)}
                      </p>
                    </div>
                  </div>

                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(comment._id)}
                      disabled={deletingId === comment._id}
                      className="rounded-md p-1 text-muted-foreground transition-colors hover:text-destructive"
                      title="Delete comment"
                    >
                      {deletingId === comment._id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {comment.content}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
