"use client";

import { useState } from "react";
import {
  MessageSquareText,
  Flag,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useMovieReviews } from "@/hooks/useMovieReviews";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import type { ReviewRecord } from "@/services/client/review.client";

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase() || "CT";
}

function SpoilerCurtain({ children }: { children: React.ReactNode }) {
  const [revealed, setRevealed] = useState(false);
  if (revealed) return <>{children}</>;
  return (
    <button
      type="button"
      onClick={() => setRevealed(true)}
      className={cn(
        TYPOGRAPHY.bodySm,
        "w-full cursor-pointer rounded-xl border border-dashed border-border bg-muted/50 py-3 text-center text-muted-foreground transition-colors hover:border-primary hover:text-primary"
      )}
    >
      ⚠ Contains spoilers — tap to reveal
    </button>
  );
}

function ReviewCard({
  review,
  isOwner,
  isAdmin,
  onEdit,
  onDelete,
  onReport,
}: {
  review: ReviewRecord;
  isOwner: boolean;
  isAdmin: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onReport: () => void;
}) {
  const user = typeof review.userId === "object" ? review.userId : null;
  const name = user?.name ?? "CineTrack Member";

  const body = (
    <div className="space-y-1.5">
      {review.title && (
        <h3 className={cn(TYPOGRAPHY.label, "text-foreground")}>
          {review.title}
        </h3>
      )}
      <p className={cn(TYPOGRAPHY.bodySm, "leading-relaxed text-foreground/90")}>
        {review.content}
      </p>
    </div>
  );

  return (
    <article className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={name}
              className="h-8 w-8 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 font-mono text-xs text-primary">
              {getInitials(name)}
            </span>
          )}
          <div>
            <p className={cn(TYPOGRAPHY.label, "text-foreground")}>{name}</p>
            <p className={TYPOGRAPHY.bodyXs}>{formatDate(review.createdAt)}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {review.status === "FLAGGED" && (
            <span className={cn(TYPOGRAPHY.meta, "rounded-full bg-amber-500/15 px-2 py-0.5 text-amber-700 dark:text-amber-300")}>
              Flagged
            </span>
          )}
          {isOwner && (
            <>
              <button
                type="button"
                onClick={onEdit}
                aria-label="Edit review"
                className="cursor-pointer rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onDelete}
                aria-label="Delete review"
                className="cursor-pointer rounded-full p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
          {!isOwner && (
            <button
              type="button"
              onClick={onReport}
              aria-label="Report review"
              className="cursor-pointer rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <Flag className="h-3.5 w-3.5" />
            </button>
          )}
          {isAdmin && !isOwner && (
            <button
              type="button"
              onClick={onDelete}
              aria-label="Remove review (admin)"
              className="cursor-pointer rounded-full p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-3">
        {review.isSpoiler ? <SpoilerCurtain>{body}</SpoilerCurtain> : body}
      </div>
    </article>
  );
}

export function ReviewsSection({
  movieId,
  isAuthenticated,
  currentUserId,
  isAdmin = false,
}: {
  movieId: string;
  isAuthenticated: boolean;
  currentUserId?: string;
  isAdmin?: boolean;
}) {
  const {
    items,
    pagination,
    isLoading,
    isSubmitting,
    values,
    editingId,
    myReview,
    setField,
    startEdit,
    cancelEdit,
    submit,
    remove,
    report,
    goToPage,
  } = useMovieReviews(movieId, isAuthenticated, currentUserId);

  return (
    <section className="flex flex-col gap-3">
      <h2 className={cn(TYPOGRAPHY.h4, "flex items-center gap-2 text-foreground")}>
        <MessageSquareText className="h-4 w-4" />
        Community Reviews
        {pagination && (
          <span className={cn(TYPOGRAPHY.bodyXs, "font-mono")}>
            ({pagination.total})
          </span>
        )}
      </h2>

      {/* Composer */}
      {!myReview || editingId ? (
        <div className="space-y-2.5 rounded-2xl border border-border bg-card p-4 shadow-sm">
          <Input
            placeholder="Review title (optional)"
            value={values.title}
            onChange={(e) => setField("title", e.target.value)}
            maxLength={150}
          />
          <Textarea
            placeholder={
              isAuthenticated
                ? "Share your thoughts on this film…"
                : "Sign in to write a review…"
            }
            value={values.content}
            onChange={(e) => setField("content", e.target.value)}
            rows={3}
            maxLength={5000}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex cursor-pointer items-center gap-2">
              <Checkbox
                checked={values.isSpoiler}
                onCheckedChange={(v) => setField("isSpoiler", Boolean(v))}
              />
              <span className={TYPOGRAPHY.bodyXs}>Contains spoilers</span>
            </label>
            <div className="flex gap-2">
              {editingId && (
                <Button type="button" variant="outline" size="sm" onClick={cancelEdit}>
                  Cancel
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                onClick={submit}
                disabled={isSubmitting}
              >
                {editingId ? "Update Review" : "Post Review"}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className={cn(TYPOGRAPHY.bodyXs, "rounded-xl bg-muted/50 px-4 py-2.5")}>
          You&apos;ve already reviewed this film.{" "}
          <button
            type="button"
            onClick={() => myReview && startEdit(myReview)}
            className="cursor-pointer font-semibold text-primary hover:underline"
          >
            Edit your review
          </button>
        </div>
      )}

      {/* List */}
      {isLoading ? (
        <p className={TYPOGRAPHY.bodyXs}>Loading reviews…</p>
      ) : items.length === 0 ? (
        <p className={cn(TYPOGRAPHY.bodySm, "py-4 text-center")}>
          No reviews yet — be the first to share your thoughts.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((review) => {
            const uid =
              typeof review.userId === "string"
                ? review.userId
                : review.userId._id;
            return (
              <ReviewCard
                key={review._id}
                review={review}
                isOwner={uid === currentUserId}
                isAdmin={isAdmin}
                onEdit={() => startEdit(review)}
                onDelete={() => remove(review._id)}
                onReport={() => report(review._id)}
              />
            );
          })}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            disabled={!pagination.hasPrevPage}
            onClick={() => goToPage(pagination.page - 1)}
            className="cursor-pointer rounded-full border border-border p-1.5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className={cn(TYPOGRAPHY.bodyXs, "font-mono")}>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={!pagination.hasNextPage}
            onClick={() => goToPage(pagination.page + 1)}
            className="cursor-pointer rounded-full border border-border p-1.5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
}
