"use client";

import Link from "next/link";
import { ArrowRight, Calendar, Clock, Sparkles } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import type { MovieRecord } from "@/services/client/movie.client";
import { MovieCard } from "@/components/movies/movie-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface UpcomingTimelineProps {
  movies: MovieRecord[];
  industryMap: Map<string, string>;
  isLoading: boolean;
  onWatchTrailer?: (title: string, trailerUrl?: string | null) => void;
}

function formatReleaseDate(dateStr?: string): {
  day: string;
  month: string;
  year: string;
} | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return {
    day: d.toLocaleDateString("en-GB", { day: "2-digit", timeZone: "UTC" }),
    month: d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }),
    year: d.toLocaleDateString("en-GB", { year: "numeric", timeZone: "UTC" }),
  };
}

function getDaysUntil(dateStr?: string): number | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  const todayMs = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  const targetMs = Date.UTC(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate()
  );
  return Math.round((targetMs - todayMs) / 86_400_000);
}

export function UpcomingTimeline({
  movies,
  industryMap,
  isLoading,
  onWatchTrailer,
}: UpcomingTimelineProps) {
  if (!isLoading && movies.length === 0) {
    return null;
  }

  return (
    <section
      id="upcoming-month"
      aria-labelledby="upcoming-heading"
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-sky-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sky-600 ring-1 ring-sky-500/25 dark:text-sky-400">
            <Calendar className="h-3.5 w-3.5" />
            <span>Release Calendar</span>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="h-6 w-6 text-sky-500" />
            <h2 id="upcoming-heading" className={TYPOGRAPHY.h2}>
              Upcoming Releases
            </h2>
          </div>
          <p className="max-w-xl text-sm text-muted-foreground">
            Plan ahead with the confirmed theatrical calendar — sorted by release
            date so you never miss a premiere.
          </p>
        </div>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="group gap-1 border-sky-500/30 transition-all hover:border-sky-500 hover:bg-sky-500/10 hover:text-sky-600 dark:hover:text-sky-400"
        >
          <Link href={ROUTES.PUBLIC.MOVIES_UPCOMING}>
            View All
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="relative">
          {/* Continuous vertical timeline track (left side) */}
          <div
            aria-hidden="true"
            className="absolute bottom-4 left-[19px] top-2 hidden w-0.5 bg-gradient-to-b from-sky-500/60 via-sky-500/25 to-transparent sm:block"
          />

          <div className="flex flex-col gap-5">
            {movies.slice(0, 6).map((movie, idx) => {
              const date = formatReleaseDate(movie.primaryReleaseDate);
              const daysUntil = getDaysUntil(movie.primaryReleaseDate);
              const countdownLabel =
                daysUntil === null
                  ? null
                  : daysUntil === 0
                    ? "Today"
                    : daysUntil === 1
                      ? "Tomorrow"
                      : daysUntil > 0
                        ? `In ${daysUntil} days`
                        : `${Math.abs(daysUntil)}d ago`;

              return (
                <div
                  key={movie._id}
                  className="animate-card-in relative sm:pl-14"
                  style={{ animationDelay: `${idx * 70}ms` }}
                >
                  {/* Timeline node dot — aligned with date badge */}
                  <span
                    aria-hidden="true"
                    className="absolute left-[7px] top-8 z-10 hidden h-6 w-6 items-center justify-center rounded-full border-2 border-sky-500 bg-background shadow-[0_0_0_4px_rgba(14,165,233,0.12)] sm:flex"
                  >
                    <span className="h-2 w-2 rounded-full bg-sky-500" />
                  </span>

                  {/* Connecting stem from node to card */}
                  <span
                    aria-hidden="true"
                    className="absolute left-[32px] top-[43px] z-0 hidden h-0.5 w-[24px] bg-gradient-to-r from-sky-500/60 to-transparent sm:block"
                  />

                  {/* Date badge — sits on the timeline row, left of card on mobile it moves inline */}
                  <div className="mb-2 flex items-center gap-2 sm:absolute sm:left-14 sm:top-4 sm:mb-0 sm:flex-col sm:items-start sm:gap-0.5">
                    {date ? (
                      <>
                        <div className="inline-flex items-baseline gap-1 rounded-md bg-sky-500/10 px-2 py-0.5 ring-1 ring-sky-500/25">
                          <span className="font-mono text-sm font-extrabold leading-none text-sky-600 dark:text-sky-400">
                            {date.day}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-sky-600/80 dark:text-sky-400/80">
                            {date.month}
                          </span>
                        </div>
                        {countdownLabel && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-muted-foreground">
                            <Sparkles className="h-2.5 w-2.5 text-sky-500" />
                            {countdownLabel}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                        TBA
                      </span>
                    )}
                  </div>

                  {/* Card */}
                  <div className="sm:pl-16">
                    <MovieCard
                      movie={movie}
                      industryMap={industryMap}
                      badgeText="Upcoming"
                      showDate
                      onWatchTrailer={onWatchTrailer}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}