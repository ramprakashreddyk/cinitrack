"use client";

import Link from "next/link";
import { MessageSquareWarning, RefreshCw, Check, Ban } from "lucide-react";
import {
  useReviewModeration,
  type ModerationFilter,
} from "@/hooks/useReviewModeration";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { MovieRecord } from "@/services/client/movie.client";

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusBadgeClass(status: string): string {
  if (status === "FLAGGED") {
    return "border-transparent bg-amber-500/15 text-amber-800 dark:text-amber-300";
  }
  if (status === "REMOVED") {
    return "border-transparent bg-destructive/15 text-destructive";
  }
  return "border-transparent bg-primary/15 text-primary";
}

export function ReviewsModerationView() {
  const { reviews, stats, isLoading, error, filter, setFilter, busyId, moderate, reload } =
    useReviewModeration();

  const filterButtons: { key: ModerationFilter; label: string }[] = [
    { key: "ALL", label: `All (${stats.total})` },
    { key: "FLAGGED", label: `Flagged (${stats.flagged})` },
    { key: "PUBLISHED", label: `Published (${stats.published})` },
    { key: "REMOVED", label: `Removed (${stats.removed})` },
  ];

  return (
    <div className="space-y-6 pb-24">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className={cn(TYPOGRAPHY.h2, "text-foreground")}>
            Review Moderation
          </h1>
          <Badge
            variant="outline"
            className={cn(
              TYPOGRAPHY.meta,
              "rounded-full border-border bg-card px-2.5 py-0.5 font-mono text-muted-foreground"
            )}
          >
            AUTO-FLAGGED AT 3 REPORTS
          </Badge>
        </div>
        <p className={cn(TYPOGRAPHY.bodySm, "mt-1")}>
          Review and moderate community-submitted written reviews &amp; reports.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total Reviews", value: stats.total, accent: "text-foreground" },
          { label: "Flagged", value: stats.flagged, accent: "text-amber-600 dark:text-amber-400" },
          { label: "Published", value: stats.published, accent: "text-primary" },
          { label: "Removed", value: stats.removed, accent: "text-destructive" },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-border bg-card p-3.5 shadow-sm"
          >
            <span className={cn(TYPOGRAPHY.bodyXs, "block")}>{card.label}</span>
            <span className={cn(TYPOGRAPHY.h3, "mt-1 block tabular-nums", card.accent)}>
              {card.value}
            </span>
          </div>
        ))}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription className="flex items-center justify-between gap-4">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={reload}>
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-border p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className={cn(TYPOGRAPHY.h3, "text-foreground")}>
              Community Reviews
            </h2>
            <p className={cn(TYPOGRAPHY.bodyXs)}>
              Sorted by highest report count first
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {filterButtons.map((btn) => {
              const active = filter === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setFilter(btn.key)}
                  className={cn(
                    "cursor-pointer rounded-full px-3 py-1.5 transition-colors",
                    TYPOGRAPHY.meta,
                    active
                      ? "bg-foreground text-background"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  )}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-border bg-muted/40 text-muted-foreground">
              <tr>
                <th className={cn(TYPOGRAPHY.meta, "px-5 py-3")}>Movie</th>
                <th className={cn(TYPOGRAPHY.meta, "px-4 py-3")}>Reviewer</th>
                <th className={cn(TYPOGRAPHY.meta, "px-4 py-3")}>Review</th>
                <th className={cn(TYPOGRAPHY.meta, "px-4 py-3")}>Reports</th>
                <th className={cn(TYPOGRAPHY.meta, "px-4 py-3")}>Status</th>
                <th className={cn(TYPOGRAPHY.meta, "px-5 py-3")}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-5 py-3.5" colSpan={6}>
                      <Skeleton className="h-10 w-full" />
                    </td>
                  </tr>
                ))
              ) : reviews.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className={cn(TYPOGRAPHY.bodySm, "px-5 py-12 text-center")}
                  >
                    No reviews match this filter.
                  </td>
                </tr>
              ) : (
                reviews.map((review) => {
                  const movie =
                    typeof review.movieId === "object"
                      ? (review.movieId as Pick<MovieRecord, "_id" | "title" | "slug">)
                      : null;
                  const user =
                    typeof review.userId === "object" ? review.userId : null;
                  const busy = busyId === review._id;

                  return (
                    <tr key={review._id} className="transition-colors hover:bg-muted/40">
                      <td className="px-5 py-3.5">
                        {movie ? (
                          <Link
                            href={ROUTES.PUBLIC.MOVIE_DETAILS(movie.slug)}
                            target="_blank"
                            className={cn(TYPOGRAPHY.label, "text-foreground hover:text-primary")}
                          >
                            {movie.title}
                          </Link>
                        ) : (
                          <span className={TYPOGRAPHY.bodyXs}>—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className={cn(TYPOGRAPHY.bodySm, "text-foreground")}>
                          {user?.name ?? "—"}
                        </p>
                        <p className={cn(TYPOGRAPHY.bodyXs, "font-mono")}>
                          {user?.email ?? ""}
                        </p>
                      </td>
                      <td className="max-w-xs px-4 py-3.5">
                        {review.title && (
                          <p className={cn(TYPOGRAPHY.bodySm, "font-medium text-foreground")}>
                            {review.title}
                          </p>
                        )}
                        <p className={cn(TYPOGRAPHY.bodyXs, "line-clamp-2")}>
                          {review.content}
                        </p>
                        <p className={cn(TYPOGRAPHY.bodyXs, "mt-0.5 font-mono")}>
                          {formatDate(review.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            TYPOGRAPHY.meta,
                            "font-mono tabular-nums",
                            review.reportCount > 0 ? "text-destructive" : "text-muted-foreground"
                          )}
                        >
                          {review.reportCount}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant="outline"
                          className={cn(
                            TYPOGRAPHY.meta,
                            "rounded px-2.5 py-0.5 font-mono",
                            getStatusBadgeClass(review.status)
                          )}
                        >
                          {review.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          {review.status !== "PUBLISHED" && (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={busy}
                              onClick={() => moderate(review._id, "PUBLISHED")}
                            >
                              <Check className="h-3.5 w-3.5" />
                              Restore
                            </Button>
                          )}
                          {review.status !== "REMOVED" && (
                            <Button
                              variant="destructive"
                              size="sm"
                              disabled={busy}
                              onClick={() => moderate(review._id, "REMOVED")}
                            >
                              <Ban className="h-3.5 w-3.5" />
                              Remove
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border bg-muted/40 px-5 py-3">
          <span className={cn(TYPOGRAPHY.meta, "font-mono tabular-nums")}>
            Showing {reviews.length} of {stats.total} reviews
          </span>
          <span className={cn(TYPOGRAPHY.meta, "flex items-center gap-1 font-mono")}>
            <MessageSquareWarning className="h-3.5 w-3.5" />
            Moderated actions are audit-logged
          </span>
        </div>
      </section>
    </div>
  );
}
