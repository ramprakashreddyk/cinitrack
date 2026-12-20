"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Star, Flame, Clock, Sparkles } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import type { MovieRecord } from "@/services/client/movie.client";
import { MovieCard } from "@/components/movies/movie-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type RatedTab = "TOP_RATED" | "POPULAR" | "RECENT";

interface TopRatedRankedProps {
  movies: MovieRecord[];
  topRated: MovieRecord[];
  recentMovies: MovieRecord[];
  popularMovies: MovieRecord[];
  industryMap: Map<string, string>;
  isLoading: boolean;
  onWatchTrailer?: (title: string, trailerUrl?: string | null) => void;
}

const TAB_META: Record<
  RatedTab,
  { icon: React.ElementType; subtitle: string }
> = {
  TOP_RATED: {
    icon: Star,
    subtitle: "Highest community ratings across all regions.",
  },
  POPULAR: {
    icon: Flame,
    subtitle: "Most-viewed and most-reviewed titles right now.",
  },
  RECENT: {
    icon: Clock,
    subtitle: "Freshly added to the catalog — newest arrivals first.",
  },
};

export function TopRatedRanked({
  movies,
  topRated,
  recentMovies,
  popularMovies,
  industryMap,
  isLoading,
  onWatchTrailer,
}: TopRatedRankedProps) {
  const [tab, setTab] = useState<RatedTab>("TOP_RATED");

  if (!isLoading && movies.length === 0) {
    return null;
  }

  const activeList =
    tab === "TOP_RATED"
      ? topRated
      : tab === "POPULAR"
        ? popularMovies
        : recentMovies;

  const { icon: ActiveIcon, subtitle } = TAB_META[tab];

  return (
    <section
      aria-labelledby="top-rated-heading"
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-rose-600 ring-1 ring-rose-500/25 dark:text-rose-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Community Favorites</span>
          </div>
          <div className="flex items-center gap-3">
            <ActiveIcon className="h-6 w-6 text-rose-500" />
            <h2 id="top-rated-heading" className={TYPOGRAPHY.h2}>
              Trending &amp; Top Rated
            </h2>
          </div>
          <p className="max-w-xl text-sm text-muted-foreground">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Tabs
            value={tab}
            onValueChange={(val) => setTab(val as RatedTab)}
            className="w-auto"
          >
            <TabsList>
              <TabsTrigger value="TOP_RATED">Top Rated</TabsTrigger>
              <TabsTrigger value="POPULAR">Most Popular</TabsTrigger>
              <TabsTrigger value="RECENT">Recently Added</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="group gap-1 border-rose-500/30 transition-all hover:border-rose-500 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
          >
            <Link href={`${ROUTES.PUBLIC.MOVIES}?sort=rating`}>
              Browse All
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-xl" />
          ))}
        </div>
      ) : (
        <div
          key={tab}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {activeList.slice(0, 6).map((movie, idx) => (
            <div
              key={movie._id}
              className="animate-card-in"
              style={{ animationDelay: `${idx * 55}ms` }}
            >
              <MovieCard
                movie={movie}
                industryMap={industryMap}
                rank={tab === "TOP_RATED" ? idx + 1 : undefined}
                onWatchTrailer={onWatchTrailer}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}