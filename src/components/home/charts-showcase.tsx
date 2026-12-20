"use client";

import { useState } from "react";
import Link from "next/link";
import { ROUTES } from "@/config/routes";
import { useTopCollections } from "@/hooks/useTopCollections";
import { formatCompactCurrency } from "@/lib/currency-input";
import type { MovieRecord } from "@/services/client/movie.client";
import { Skeleton } from "@/components/ui/skeleton";

type MainMode = "BOX_OFFICE" | "RATINGS";
type RatingsSubMode = "TOP_RATED" | "MOST_POPULAR";

interface ChartsShowcaseProps {
  topRated: MovieRecord[];
  popularMovies: MovieRecord[];
  industryMap: Map<string, string>;
  indiaCountryId?: string;
  isLoading: boolean;
  onWatchTrailer?: (title: string, trailerUrl?: string | null) => void;
}

function getMovieIndustry(
  movie: MovieRecord,
  industryMap: Map<string, string>
): string {
  if (movie.filmIndustryId && typeof movie.filmIndustryId === "object") {
    return movie.filmIndustryId.name;
  }
  if (typeof movie.filmIndustryId === "string") {
    return industryMap.get(movie.filmIndustryId) ?? "Global";
  }
  return "Global";
}

export function ChartsShowcase({
  topRated,
  popularMovies,
  industryMap,
  indiaCountryId,
  isLoading,
}: ChartsShowcaseProps) {
  const [mainMode, setMainMode] = useState<MainMode>("BOX_OFFICE");
  const [ratingsSub, setRatingsSub] = useState<RatingsSubMode>("TOP_RATED");

  const {
    scope: collectionScope,
    setScope: setCollectionScope,
    movies: collectionMovies,
    isLoading: collectionsLoading,
  } = useTopCollections(5, indiaCountryId);

  const isBoxOffice = mainMode === "BOX_OFFICE";
  const displayedMovies = isBoxOffice
    ? collectionMovies.slice(0, 5)
    : ratingsSub === "TOP_RATED"
    ? topRated.slice(0, 5)
    : popularMovies.slice(0, 5);

  const loadingList = isBoxOffice ? collectionsLoading : isLoading;

  return (
    <section className="flex flex-col gap-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span
            className="font-mono text-xs uppercase tracking-widest"
            style={{ color: "var(--accent-indigo)" }}
          >
            04 / Verified Rankings
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-foreground sm:text-4xl">
            Box Office &amp; Top Rated
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Main Mode Switcher */}
          <div className="elevated-surface inline-flex rounded-full p-1">
            <button
              type="button"
              onClick={() => setMainMode("BOX_OFFICE")}
              className={`rounded-full px-4 py-1.5 font-sans text-xs font-semibold transition-colors ${
                isBoxOffice
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Box Office
            </button>
            <button
              type="button"
              onClick={() => setMainMode("RATINGS")}
              className={`rounded-full px-4 py-1.5 font-sans text-xs font-semibold transition-colors ${
                !isBoxOffice
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Community Ratings
            </button>
          </div>

          {/* Sub-Tabs */}
          {isBoxOffice ? (
            <div className="elevated-surface inline-flex rounded-full p-1">
              <button
                type="button"
                onClick={() => setCollectionScope("CURRENT_YEAR")}
                className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
                  collectionScope === "CURRENT_YEAR"
                    ? "surface-panel font-semibold text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                This Year
              </button>
              <button
                type="button"
                onClick={() => setCollectionScope("ALL_TIME")}
                className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
                  collectionScope === "ALL_TIME"
                    ? "surface-panel font-semibold text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                All Time
              </button>
            </div>
          ) : (
            <div className="elevated-surface inline-flex rounded-full p-1">
              <button
                type="button"
                onClick={() => setRatingsSub("TOP_RATED")}
                className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
                  ratingsSub === "TOP_RATED"
                    ? "surface-panel font-semibold text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Top Rated
              </button>
              <button
                type="button"
                onClick={() => setRatingsSub("MOST_POPULAR")}
                className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
                  ratingsSub === "MOST_POPULAR"
                    ? "surface-panel font-semibold text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Most Popular
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="surface-panel flex flex-col gap-5 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs uppercase text-muted-foreground">
              Global Trajectory
            </span>
            <svg
              width="120"
              height="28"
              viewBox="0 0 120 28"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4338CA" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#4338CA" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon
                points="2,24 24,18 46,20 70,11 94,13 118,4 118,28 2,28"
                fill="url(#sparkGrad)"
              />
              <polyline
                points="2,24 24,18 46,20 70,11 94,13 118,4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ color: "var(--accent-indigo)" }}
              />
            </svg>
          </div>
          <span className="font-mono text-[11px] text-muted-foreground">
            Reported figures verified · Unverified marked explicitly
          </span>
        </div>

        {loadingList ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : displayedMovies.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No ranked entries available for this filter yet.
          </p>
        ) : (
          <div className="divide-y divide-hairline border-hairline">
            {displayedMovies.map((movie, idx) => {
              const year = movie.primaryReleaseDate
                ? new Date(movie.primaryReleaseDate).getFullYear()
                : "TBA";
              const industry = getMovieIndustry(movie, industryMap);
              const director =
                movie.directors?.[0]?.name ||
                (typeof movie.director === "string"
                  ? movie.director
                  : movie.director?.name) ||
                "Cinema";

              const maxMetric = isBoxOffice
                ? Math.max(
                    ...displayedMovies.map((d) => d.grossCollection ?? 0),
                    1
                  )
                : 10;
              const currentMetric = isBoxOffice
                ? movie.grossCollection ?? 0
                : movie.averageRating ?? 0;
              const barPct = Math.max(
                10,
                Math.min(100, Math.round((currentMetric / maxMetric) * 100))
              );

              const primaryMetric = isBoxOffice
                ? movie.grossCollection && movie.grossCollection > 0
                  ? formatCompactCurrency(
                      movie.grossCollection,
                      movie.currency || "INR"
                    )
                  : "Unreported"
                : movie.averageRating
                ? `★ ${movie.averageRating.toFixed(1)}`
                : "NR";

              const secondaryMetric = isBoxOffice
                ? movie.boxOfficeVerdict
                  ? `Reported · ${movie.boxOfficeVerdict}`
                  : "Reported Gross"
                : movie.ratingCount
                ? `${movie.ratingCount.toLocaleString()} votes`
                : "Community Score";

              return (
                <Link
                  key={movie._id}
                  href={ROUTES.PUBLIC.MOVIE_DETAILS(movie.slug)}
                  className="group relative flex items-center justify-between gap-4 overflow-hidden rounded-xl px-3 py-4 transition-colors hover:bg-primary/5"
                >
                  <div
                    className="animate-bar-grow pointer-events-none absolute inset-y-1 left-0 rounded-lg opacity-45 transition-opacity group-hover:opacity-75"
                    style={{
                      width: `${barPct}%`,
                      background:
                        idx === 0
                          ? "linear-gradient(90deg, var(--tint-indigo), transparent)"
                          : idx === 1
                          ? "linear-gradient(90deg, var(--tint-violet), transparent)"
                          : "linear-gradient(90deg, var(--tint-blue), transparent)",
                      animationDelay: `${idx * 90}ms`,
                    }}
                  />
                  <div className="relative z-10 flex min-w-0 items-center gap-4">
                    <span
                      className="w-8 font-mono text-lg font-bold"
                      style={{
                        color:
                          idx === 0
                            ? "var(--accent-indigo)"
                            : idx === 1
                            ? "var(--accent-violet)"
                            : idx === 2
                            ? "var(--accent-coral)"
                            : "var(--text-secondary)",
                      }}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-bold text-foreground group-hover:underline sm:text-lg">
                        {movie.title}
                      </p>
                      <p className="truncate font-mono text-xs text-muted-foreground">
                        {year} · {industry} · Dir. {director}
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 shrink-0 text-right">
                    <p
                      className="font-mono text-sm font-bold sm:text-base"
                      style={{
                        color:
                          !isBoxOffice && movie.averageRating
                            ? "var(--accent-coral)"
                            : "var(--text-primary)",
                      }}
                    >
                      {primaryMetric}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {secondaryMetric}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
