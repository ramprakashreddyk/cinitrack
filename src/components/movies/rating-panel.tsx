"use client";

import { useState } from "react";
import { Star, X } from "lucide-react";
import { useMovieRating } from "@/hooks/useMovieRating";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";

export function RatingPanel({
  movieId,
  isAuthenticated,
}: {
  movieId: string;
  isAuthenticated: boolean;
}) {
  const { summary, isSaving, submitRating, removeRating } = useMovieRating(
    movieId,
    isAuthenticated
  );
  const [hoverScore, setHoverScore] = useState<number | null>(null);

  const maxCount = Math.max(1, ...Object.values(summary.distribution));
  const activeScore = hoverScore ?? summary.userRating ?? 0;

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className={cn(TYPOGRAPHY.h4, "text-foreground")}>Rate This Film</h2>
        {summary.userRating !== null && (
          <button
            type="button"
            onClick={removeRating}
            disabled={isSaving}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive disabled:opacity-50"
          >
            <X className="h-3 w-3" />
            Clear my rating
          </button>
        )}
      </div>

      <div
        className="flex flex-wrap items-center gap-1"
        onMouseLeave={() => setHoverScore(null)}
      >
        {Array.from({ length: 10 }).map((_, idx) => {
          const score = idx + 1;
          const filled = score <= activeScore;
          return (
            <button
              key={score}
              type="button"
              disabled={isSaving}
              onMouseEnter={() => setHoverScore(score)}
              onClick={() => submitRating(score)}
              aria-label={`Rate ${score} out of 10`}
              className="cursor-pointer p-0.5 transition-transform hover:scale-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Star
                className={cn(
                  "h-6 w-6 transition-colors",
                  filled
                    ? "fill-amber-400 text-amber-400"
                    : "fill-none text-muted-foreground"
                )}
              />
            </button>
          );
        })}
        <span className={cn(TYPOGRAPHY.bodySm, "ml-2 font-mono")}>
          {summary.userRating ? `${summary.userRating}/10` : "Tap to rate"}
        </span>
      </div>

      <div className="flex items-center justify-between border-t border-border pt-3">
        <div>
          <span className={cn(TYPOGRAPHY.h3, "text-foreground")}>
            {summary.averageRating > 0 ? summary.averageRating.toFixed(1) : "—"}
          </span>
          <span className={cn(TYPOGRAPHY.bodyXs, "ml-1")}>/ 10</span>
        </div>
        <span className={cn(TYPOGRAPHY.bodyXs)}>
          {summary.ratingCount.toLocaleString()} rating
          {summary.ratingCount === 1 ? "" : "s"}
        </span>
      </div>

      {/* Distribution bars */}
      <div className="flex flex-col gap-1">
        {Array.from({ length: 10 }).map((_, idx) => {
          const score = 10 - idx;
          const count = summary.distribution[score] ?? 0;
          const pct = (count / maxCount) * 100;
          return (
            <div key={score} className="flex items-center gap-2">
              <span className={cn(TYPOGRAPHY.bodyXs, "w-4 font-mono tabular-nums")}>
                {score}
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-amber-400/80"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span
                className={cn(
                  TYPOGRAPHY.bodyXs,
                  "w-6 text-right font-mono tabular-nums"
                )}
              >
                {count}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
