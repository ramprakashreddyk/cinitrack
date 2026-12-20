"use client";

import Link from "next/link";
import { ArrowRight, History, Ticket, TrendingUp } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import type { MovieRecord } from "@/services/client/movie.client";
import { MovieCard } from "@/components/movies/movie-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface RecentlyReleasedSectionProps {
  movies: MovieRecord[];
  industryMap: Map<string, string>;
  isLoading: boolean;
  onWatchTrailer?: (title: string, trailerUrl?: string | null) => void;
}

export function RecentlyReleasedSection({
  movies,
  industryMap,
  isLoading,
  onWatchTrailer,
}: RecentlyReleasedSectionProps) {
  if (!isLoading && movies.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="recently-released-heading"
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-600 ring-1 ring-amber-500/25 dark:text-amber-400">
            <History className="h-3.5 w-3.5" />
            <span>Box Office &amp; Verdicts (11–45 Days)</span>
          </div>
          <div className="flex items-center gap-3">
            <TrendingUp className="h-6 w-6 text-amber-500" />
            <h2 id="recently-released-heading" className={TYPOGRAPHY.h2}>
              Recently Released
            </h2>
          </div>
          <p className="max-w-xl text-sm text-muted-foreground">
            Catch the verdicts, box office numbers, and community reactions from
            films that hit theaters in the past six weeks.
          </p>
        </div>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="group gap-1 border-amber-500/30 transition-all hover:border-amber-500 hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400"
        >
          <Link href={`${ROUTES.PUBLIC.MOVIES}?status=released`}>
            View All
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {movies.slice(0, 6).map((movie, idx) => (
            <div
              key={movie._id}
              className="animate-card-in"
              style={{ animationDelay: `${idx * 60}ms` }}
            >
              <MovieCard
                movie={movie}
                industryMap={industryMap}
                badgeText="Released"
                showDate
                onWatchTrailer={onWatchTrailer}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}