"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, Flame, History, Play, Star } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { getVerdictStyle } from "@/lib/box-office-verdict";
import { formatCompactCurrency } from "@/lib/currency-input";
import { cn } from "@/lib/utils";
import type { MovieRecord } from "@/services/client/movie.client";
import { formatReleaseDate, getIndustryName } from "@/components/movies/movie-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ScreenTab = "NOW_SHOWING" | "RECENTLY_RELEASED";

interface OnScreensShowcaseProps {
  nowShowing: MovieRecord[];
  recentlyReleased: MovieRecord[];
  industryMap: Map<string, string>;
  isLoading: boolean;
  onWatchTrailer?: (title: string, trailerUrl?: string | null) => void;
}

export function OnScreensShowcase({
  nowShowing,
  recentlyReleased,
  industryMap,
  isLoading,
  onWatchTrailer,
}: OnScreensShowcaseProps) {
  const defaultTab: ScreenTab =
    nowShowing.length > 0 ? "NOW_SHOWING" : "RECENTLY_RELEASED";
  const [tab, setTab] = useState<ScreenTab>(defaultTab);
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (!isLoading && nowShowing.length === 0 && recentlyReleased.length === 0) {
    return null;
  }

  const activeTab =
    tab === "NOW_SHOWING" && nowShowing.length === 0 && recentlyReleased.length > 0
      ? "RECENTLY_RELEASED"
      : tab;

  const list = (activeTab === "NOW_SHOWING" ? nowShowing : recentlyReleased).slice(
    0,
    6
  );
  const safeIdx = list.length > 0 ? selectedIndex % list.length : 0;
  const activeMovie = list[safeIdx];

  const viewAllHref =
    activeTab === "NOW_SHOWING"
      ? ROUTES.PUBLIC.MOVIES_NOW_SHOWING
      : `${ROUTES.PUBLIC.MOVIES}?status=released`;

  return (
    <section
      aria-labelledby="on-screens-heading"
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            {activeTab === "NOW_SHOWING" ? (
              <Flame className="h-3.5 w-3.5" />
            ) : (
              <History className="h-3.5 w-3.5" />
            )}
            <span>Interactive Screening Reel</span>
          </div>
          <h2 id="on-screens-heading" className={TYPOGRAPHY.h2}>
            On Screens &amp; Recent Releases
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Tabs
            value={activeTab}
            onValueChange={(v) => {
              setTab(v as ScreenTab);
              setSelectedIndex(0);
            }}
            className="w-auto"
          >
            <TabsList>
              <TabsTrigger value="NOW_SHOWING">
                Now Showing ({nowShowing.length})
              </TabsTrigger>
              <TabsTrigger value="RECENTLY_RELEASED">
                Recently Released ({recentlyReleased.length})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Button asChild variant="ghost" size="sm" className="gap-1">
            <Link href={viewAllHref}>
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Skeleton className="h-80 rounded-2xl lg:col-span-5" />
          <Skeleton className="h-80 rounded-2xl lg:col-span-7" />
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center text-sm text-muted-foreground">
          No movies in this category right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left 5 Cols: Numbered Interactive Marquee List */}
          <div className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm lg:col-span-5">
            {list.map((m, idx) => {
              const isSelected = idx === safeIdx;
              const verdictStyle = getVerdictStyle(m.boxOfficeVerdict);
              const industry = getIndustryName(m, industryMap);
              return (
                <button
                  key={m._id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={cn(
                    "group flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-all duration-200",
                    isSelected
                      ? "bg-primary/10"
                      : "hover:bg-muted/50"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold transition-colors",
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground group-hover:text-foreground"
                      )}
                    >
                      0{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={cn(
                          "truncate font-display text-sm font-bold transition-colors",
                          isSelected ? "text-primary" : "text-foreground"
                        )}
                      >
                        {m.title}
                      </p>
                      <p className="truncate font-mono text-[11px] text-muted-foreground">
                        {[formatReleaseDate(m.primaryReleaseDate), industry]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {verdictStyle && (
                      <Badge
                        variant="outline"
                        className={cn(
                          "hidden px-2 py-0 text-[10px] sm:inline-flex",
                          verdictStyle.badgeClass
                        )}
                      >
                        {verdictStyle.label}
                      </Badge>
                    )}
                    {m.averageRating !== undefined && m.averageRating > 0 && (
                      <span className="inline-flex items-center gap-0.5 font-mono text-xs font-bold text-primary">
                        <Star className="h-3 w-3 fill-primary text-primary" />
                        {m.averageRating.toFixed(1)}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right 7 Cols: Animated Spotlight Feature Panel */}
          {activeMovie && (() => {
            const verdictStyle = getVerdictStyle(activeMovie.boxOfficeVerdict);
            const industry = getIndustryName(activeMovie, industryMap);
            const trailer = activeMovie.trailerUrl || activeMovie.teaserUrl;
            const grossText = formatCompactCurrency(
              activeMovie.grossCollection,
              activeMovie.currency
            );
            const summary =
              activeMovie.tagline ||
              activeMovie.shortDescription ||
              activeMovie.synopsis;

            return (
              <div
                key={activeMovie._id}
                className={cn(
                  "animate-slide-right relative flex flex-col justify-between overflow-hidden rounded-2xl border-2 bg-card p-6 shadow-md sm:p-8 lg:col-span-7",
                  verdictStyle?.cardBorderClass ?? "border-border"
                )}
              >
                <div
                  className={cn(
                    "absolute inset-x-0 top-0 h-1.5",
                    verdictStyle
                      ? verdictStyle.stripClass
                      : "bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500"
                  )}
                />

                <div className="space-y-4 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {verdictStyle && (
                        <Badge
                          variant="outline"
                          className={cn(
                            "px-2.5 py-0.5 text-xs font-bold uppercase",
                            verdictStyle.badgeClass
                          )}
                        >
                          {verdictStyle.label}
                        </Badge>
                      )}
                      {industry && (
                        <Badge variant="secondary" className="font-mono text-xs">
                          {industry}
                        </Badge>
                      )}
                      {activeMovie.runtime > 0 && (
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {activeMovie.runtime}m
                        </span>
                      )}
                    </div>

                    {activeMovie.averageRating !== undefined &&
                      activeMovie.averageRating > 0 && (
                        <div className="inline-flex items-center gap-1 rounded-lg bg-primary/15 px-3 py-1 font-mono text-sm font-bold text-primary">
                          <Star className="h-4 w-4 fill-primary text-primary" />
                          <span>{activeMovie.averageRating.toFixed(1)}</span>
                        </div>
                      )}
                  </div>

                  <div className="space-y-2">
                    <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-primary">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatReleaseDate(activeMovie.primaryReleaseDate) ?? "TBA"}
                    </p>
                    <h3 className={cn(TYPOGRAPHY.h1, "text-foreground")}>
                      {activeMovie.title}
                    </h3>
                    {summary && (
                      <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                        {summary}
                      </p>
                    )}
                  </div>

                  {(activeMovie.director || activeMovie.leadActor) && (
                    <div className="flex flex-wrap items-center gap-2">
                      {activeMovie.director && (
                        <Link
                          href={ROUTES.PUBLIC.PERSON_PROFILE(
                            activeMovie.director._id
                          )}
                          className="rounded-md border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                        >
                          Dir. {activeMovie.director.name}
                        </Link>
                      )}
                      {activeMovie.leadActor && (
                        <Link
                          href={ROUTES.PUBLIC.PERSON_PROFILE(
                            activeMovie.leadActor._id
                          )}
                          className="rounded-md border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:border-primary/40 hover:text-primary"
                        >
                          {activeMovie.leadActor.name}
                        </Link>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button asChild className="gap-1.5 rounded-full">
                      <Link
                        href={ROUTES.PUBLIC.MOVIE_DETAILS(activeMovie.slug)}
                      >
                        Explore Film
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                    {trailer && onWatchTrailer && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => onWatchTrailer(activeMovie.title, trailer)}
                        className="gap-1.5 rounded-full"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        Watch Trailer
                      </Button>
                    )}
                  </div>

                  {grossText && (
                    <div className="text-right">
                      <span className="block font-mono text-[10px] uppercase text-muted-foreground">
                        Gross
                      </span>
                      <span className="font-mono text-sm font-extrabold text-primary">
                        {grossText}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </section>
  );
}
