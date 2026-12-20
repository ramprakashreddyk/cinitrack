"use client";

import Link from "next/link";
import { ArrowRight, Crown, TrendingUp } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import {
  useTopCollections,
  type CollectionScope,
} from "@/hooks/useTopCollections";
import { MovieCard } from "@/components/movies/movie-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface TopCollectionsRailProps {
  indiaCountryId?: string;
  onWatchTrailer?: (title: string, trailerUrl?: string | null) => void;
}

const SCOPE_OPTIONS: { value: CollectionScope; label: string }[] = [
  { value: "CURRENT_YEAR", label: "This Year" },
  { value: "ALL_TIME", label: "All-Time" },
  { value: "WORLDWIDE", label: "Worldwide" },
  { value: "INDIA", label: "India" },
];

export function TopCollectionsRail({
  indiaCountryId,
  onWatchTrailer,
}: TopCollectionsRailProps) {
  const { scope, setScope, movies, isLoading } = useTopCollections(
    6,
    indiaCountryId
  );

  if (!isLoading && movies.length === 0 && scope === "CURRENT_YEAR") {
    return null;
  }

  return (
    <section
      id="box-office"
      aria-labelledby="box-office-heading"
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-violet-600 ring-1 ring-violet-500/25 dark:text-violet-400">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Box Office Leaderboard</span>
          </div>
          <div className="flex items-center gap-3">
            <Crown className="h-6 w-6 text-violet-500" />
            <h2 id="box-office-heading" className={TYPOGRAPHY.h2}>
              Top Collections
            </h2>
          </div>
          <p className="max-w-xl text-sm text-muted-foreground">
            Ranked by worldwide theatrical gross — see which films are breaking
            records across every market.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Tabs
            value={scope}
            onValueChange={(val) => setScope(val as CollectionScope)}
            className="w-auto"
          >
            <TabsList>
              {SCOPE_OPTIONS.map((opt) => (
                <TabsTrigger key={opt.value} value={opt.value}>
                  {opt.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="group gap-1 border-violet-500/30 transition-all hover:border-violet-500 hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400"
          >
            <Link href={`${ROUTES.PUBLIC.MOVIES}?sort=collection`}>
              Full Chart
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
      ) : movies.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-card/50 p-10 text-center">
          <Crown className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">
            No box office records match this filter yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {movies.map((movie, idx) => (
            <div
              key={movie._id}
              className="animate-card-in relative"
              style={{ animationDelay: `${idx * 60}ms` }}
            >
              {/* Podium glow for top 3 */}
              {idx < 3 && (
                <div
                  aria-hidden="true"
                  className={
                    idx === 0
                      ? "pointer-events-none absolute -inset-0.5 -z-10 rounded-2xl bg-gradient-to-br from-amber-400/30 via-amber-300/10 to-transparent blur-sm"
                      : idx === 1
                        ? "pointer-events-none absolute -inset-0.5 -z-10 rounded-2xl bg-gradient-to-br from-slate-300/25 via-slate-200/10 to-transparent blur-sm"
                        : "pointer-events-none absolute -inset-0.5 -z-10 rounded-2xl bg-gradient-to-br from-orange-400/25 via-orange-300/10 to-transparent blur-sm"
                  }
                />
              )}
              <MovieCard
                movie={movie}
                rank={idx + 1}
                showCollection
                onWatchTrailer={onWatchTrailer}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}