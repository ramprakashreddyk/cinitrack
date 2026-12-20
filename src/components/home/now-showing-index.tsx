"use client";

import Link from "next/link";
import { ArrowRight, Flame, Ticket } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import type { MovieRecord } from "@/services/client/movie.client";
import { MovieCard } from "@/components/movies/movie-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface NowShowingIndexProps {
  movies: MovieRecord[];
  industryMap: Map<string, string>;
  isLoading: boolean;
  onWatchTrailer?: (title: string, trailerUrl?: string | null) => void;
}

export function NowShowingIndex({
  movies,
  industryMap,
  isLoading,
  onWatchTrailer,
}: NowShowingIndexProps) {
  if (!isLoading && movies.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="now-showing-heading"
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-600 ring-1 ring-emerald-500/25 dark:text-emerald-400">
            <Flame className="h-3.5 w-3.5 animate-pulse" />
            <span>In Theaters Now (First 10 Days)</span>
          </div>
          <div className="flex items-center gap-3">
            <Ticket className="h-6 w-6 text-emerald-500" />
            <h2 id="now-showing-heading" className={TYPOGRAPHY.h2}>
              Now Showing
            </h2>
          </div>
          <p className="max-w-xl text-sm text-muted-foreground">
            Freshly released films currently lighting up theaters worldwide —
            catch them while they&apos;re hot.
          </p>
        </div>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="group gap-1 border-emerald-500/30 transition-all hover:border-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-600"
        >
          <Link href={ROUTES.PUBLIC.MOVIES_NOW_SHOWING}>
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