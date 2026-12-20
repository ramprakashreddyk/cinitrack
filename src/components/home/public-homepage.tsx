"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { usePublicHome } from "@/hooks/usePublicHome";
import { PublicShell } from "@/components/shared/public-shell";
import { Reveal } from "@/components/shared/reveal";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { CinemaPulseBar } from "@/components/home/cinema-pulse-bar";
import { DiscoveryExplorer } from "@/components/home/discovery-explorer";
import { TheatricalPulse } from "@/components/home/theatrical-pulse";
import { LatestAnnouncements } from "@/components/home/latest-announcements";
import { ChartsShowcase } from "@/components/home/charts-showcase";
import { FeaturedTalentStrip } from "@/components/home/featured-talent-strip";
import { TaxonomyMosaic } from "@/components/home/taxonomy-mosaic";
import { TrailerModal } from "@/components/movies/trailer-modal";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function PublicHomepage() {
  const {
    banners,
    movies,
    nowShowing,
    recentlyReleased,
    upcoming,
    topRated,
    popularMovies,
    genres,
    industries,
    industryMap,
    indiaCountryId,
    announcements,
    isLoading,
    error,
    reload,
  } = usePublicHome();

  const [trailerState, setTrailerState] = useState<{
    open: boolean;
    title: string;
    url?: string | null;
  }>({ open: false, title: "", url: null });

  const handleWatchTrailer = useCallback(
    (title: string, trailerUrl?: string | null) => {
      setTrailerState({ open: true, title, url: trailerUrl ?? null });
    },
    []
  );

  return (
    <PublicShell noTopPadding>
      {error && (
        <div className="mx-auto w-full max-w-[1360px] px-4 pt-6 sm:px-6">
          <Alert variant="destructive">
            <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
              <span>{error}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={reload}
                className="h-8 gap-1.5"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      )}

      {/* B. Architectural Kinetic Hero — Featured Movie Spotlight */}
      <HeroCarousel
        banners={banners}
        movies={movies}
        industryMap={industryMap}
        isLoading={isLoading}
        onWatchTrailer={handleWatchTrailer}
      />

      {/* C. Architectural Quick Discovery Ticker */}
      <CinemaPulseBar
        nowShowingCount={nowShowing.length}
        upcomingCount={upcoming.length}
        recentlyReleasedCount={recentlyReleased.length}
        totalCatalogCount={movies.length}
        industriesCount={industries.length}
        isLoading={isLoading}
      />

      {/* Main Editorial Sections D–J */}
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-20 px-4 py-16 sm:px-6">
        {/* D. 01 / Discovery Explorer */}
        <Reveal>
          <DiscoveryExplorer
            movies={movies}
            genres={genres}
            industries={industries}
            industryMap={industryMap}
            isLoading={isLoading}
          />
        </Reveal>

        {/* E. 02 / Theatrical & Release Pulse */}
        <Reveal delay={60}>
          <TheatricalPulse
            nowShowing={nowShowing}
            upcoming={upcoming}
            recentlyReleased={recentlyReleased}
            industryMap={industryMap}
            isLoading={isLoading}
          />
        </Reveal>

        {/* F. 03 / Editorial Dispatch — Cinema Headlines */}
        <Reveal delay={60}>
          <LatestAnnouncements
            announcements={announcements}
            isLoading={isLoading}
          />
        </Reveal>

        {/* G. 04 / Verified Rankings — Box Office & Top Rated */}
        <Reveal delay={60}>
          <ChartsShowcase
            topRated={topRated}
            popularMovies={popularMovies}
            industryMap={industryMap}
            indiaCountryId={indiaCountryId}
            isLoading={isLoading}
            onWatchTrailer={handleWatchTrailer}
          />
        </Reveal>

        {/* H. 05 / Creators & Icons — Directors & Stars */}
        <Reveal delay={60}>
          <FeaturedTalentStrip movies={movies} />
        </Reveal>

        {/* I. 06 / Global Film Industries — Explore World Cinema */}
        <Reveal delay={60}>
          <TaxonomyMosaic
            genres={genres}
            industries={industries}
            movies={movies}
          />
        </Reveal>

        {/* J. Personal Watchlist CTA */}
        <Reveal delay={60}>
          <section
            className="surface-panel flex flex-col justify-between gap-6 rounded-3xl p-8 shadow-sm sm:p-12 lg:flex-row lg:items-center"
            style={{
              background:
                "linear-gradient(135deg, var(--tint-indigo), var(--bg-surface) 60%, var(--tint-coral))",
            }}
          >
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
                Your Next Favourite Film Starts Here.
              </h2>
              <p className="mt-2.5 font-sans text-sm text-muted-foreground sm:text-base">
                Keep track of movies you want to watch, follow upcoming releases,
                and explore cinema from around the world.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                href={ROUTES.PUBLIC.MOVIES}
                className="rounded-full px-6 py-3 font-sans text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                style={{ backgroundColor: "var(--accent-indigo)" }}
              >
                Explore Movies
              </Link>
              <Link
                href={ROUTES.PUBLIC.WATCHLIST}
                className="surface-panel rounded-full px-6 py-3 font-sans text-sm font-semibold text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60"
              >
                Open Watchlist
              </Link>
            </div>
          </section>
        </Reveal>
      </div>

      <TrailerModal
        open={trailerState.open}
        onOpenChange={(open) => setTrailerState((prev) => ({ ...prev, open }))}
        title={trailerState.title}
        trailerUrl={trailerState.url ?? undefined}
      />
    </PublicShell>
  );
}
