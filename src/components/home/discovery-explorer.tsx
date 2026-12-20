"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookmarkPlus, Search, Star } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { getEffectiveReleaseBucket } from "@/lib/release-bucket";
import type { MasterDataRecord } from "@/services/client/master-data.client";
import type { MovieRecord } from "@/services/client/movie.client";
import { Skeleton } from "@/components/ui/skeleton";

interface DiscoveryExplorerProps {
  movies: MovieRecord[];
  genres: MasterDataRecord[];
  industries: MasterDataRecord[];
  industryMap: Map<string, string>;
  isLoading: boolean;
}

const TILE_GRADIENTS = [
  "linear-gradient(135deg, #4338CA, #2563EB)",
  "linear-gradient(135deg, #6D28D9, #BE123C)",
  "linear-gradient(135deg, #1D4ED8, #047857)",
  "linear-gradient(135deg, #BE123C, #4338CA)",
  "linear-gradient(135deg, #6D28D9, #1D4ED8)",
];

function getMonogram(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
  }
  return title.slice(0, 2).toUpperCase() || "CT";
}

function getMovieIndustryName(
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

function getCreditText(val?: string | { name: string } | null): string | null {
  if (!val) return null;
  return typeof val === "string" ? val : val.name;
}

function getMovieGenreNames(movie: MovieRecord): string[] {
  return (movie.genreIds ?? [])
    .map((g) => (typeof g === "object" && g !== null ? g.name : null))
    .filter((name): name is string => Boolean(name));
}

function getStatusBadge(movie: MovieRecord) {
  const bucket = getEffectiveReleaseBucket(
    movie.primaryReleaseDate,
    movie.globalReleaseStatus
  );
  if (bucket === "NOW_SHOWING") {
    return {
      label: "Now Showing",
      bg: "var(--tint-jade)",
      color: "var(--accent-jade)",
    };
  }
  if (bucket === "UPCOMING") {
    return {
      label: "Upcoming",
      bg: "var(--tint-coral)",
      color: "var(--accent-coral)",
    };
  }
  return {
    label: "Released",
    bg: "var(--tint-blue)",
    color: "var(--accent-blue)",
  };
}

function getDaysUntilLabel(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  const diff = Math.ceil((d.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (diff > 0) return `In ${diff} Days`;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function DiscoveryExplorer({
  movies,
  genres,
  industries,
  industryMap,
  isLoading,
}: DiscoveryExplorerProps) {
  const [search, setSearch] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("all");
  const [selectedLanguage, setSelectedLanguage] = useState("all");
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedGenre, setSelectedGenre] = useState("all");

  const languages = useMemo(() => {
    const set = new Set<string>();
    for (const m of movies) {
      if (m.originalLanguage) set.add(m.originalLanguage);
    }
    return Array.from(set).sort();
  }, [movies]);

  const years = useMemo(() => {
    const set = new Set<number>();
    for (const m of movies) {
      if (m.primaryReleaseDate) {
        const y = new Date(m.primaryReleaseDate).getFullYear();
        if (!Number.isNaN(y)) set.add(y);
      }
    }
    return Array.from(set).sort((a, b) => b - a);
  }, [movies]);

  const filteredMovies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return movies
      .filter((m) => {
        const indName = getMovieIndustryName(m, industryMap);
        const movieGenres = getMovieGenreNames(m);
        const year = m.primaryReleaseDate
          ? String(new Date(m.primaryReleaseDate).getFullYear())
          : "";

        if (
          selectedIndustry !== "all" &&
          indName.toLowerCase() !== selectedIndustry.toLowerCase()
        ) {
          return false;
        }
        if (
          selectedLanguage !== "all" &&
          (m.originalLanguage ?? "").toLowerCase() !==
            selectedLanguage.toLowerCase()
        ) {
          return false;
        }
        if (selectedYear !== "all" && year !== selectedYear) {
          return false;
        }
        if (
          selectedGenre !== "all" &&
          !movieGenres.some(
            (g) => g.toLowerCase() === selectedGenre.toLowerCase()
          )
        ) {
          return false;
        }
        if (q) {
          const haystack = [
            m.title,
            getCreditText(m.director),
            getCreditText(m.leadActor),
            indName,
            m.originalLanguage,
            ...movieGenres,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .slice(0, 5);
  }, [
    movies,
    industryMap,
    search,
    selectedIndustry,
    selectedLanguage,
    selectedYear,
    selectedGenre,
  ]);

  const visibleGenres = genres.slice(0, 8);

  return (
    <section id="discovery-explorer" className="flex flex-col gap-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span
            className="font-mono text-xs uppercase tracking-widest"
            style={{ color: "var(--accent-indigo)" }}
          >
            01 / Discovery Explorer
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold text-foreground sm:text-4xl">
            Find Your Next Movie
          </h2>
        </div>
        <Link
          href={ROUTES.PUBLIC.MOVIES}
          className="inline-flex items-center gap-1.5 font-sans text-sm font-semibold hover:underline"
          style={{ color: "var(--accent-indigo)" }}
        >
          <span>Open Full Catalog</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Unified Command Filter Bar */}
      <div className="surface-panel flex flex-col items-stretch gap-3 rounded-2xl p-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search movies, actors, and directors..."
            className="elevated-surface w-full rounded-xl border-0 py-2.5 pl-10 pr-4 font-sans text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <select
            value={selectedIndustry}
            onChange={(e) => setSelectedIndustry(e.target.value)}
            aria-label="Filter by Industry"
            className="elevated-surface rounded-xl border-0 px-3.5 py-2.5 font-sans text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary sm:text-sm"
          >
            <option value="all">All Industries</option>
            {industries.map((ind) => (
              <option key={ind._id} value={ind.name}>
                {ind.name}
              </option>
            ))}
          </select>

          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            aria-label="Filter by Language"
            className="elevated-surface rounded-xl border-0 px-3.5 py-2.5 font-sans text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary sm:text-sm"
          >
            <option value="all">All Languages</option>
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            aria-label="Filter by Release Year"
            className="elevated-surface rounded-xl border-0 px-3.5 py-2.5 font-sans text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary sm:text-sm"
          >
            <option value="all">All Years</option>
            {years.map((year) => (
              <option key={year} value={String(year)}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Magnetic Genre Pills */}
      {visibleGenres.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedGenre("all")}
            className={`rounded-full px-4 py-1.5 font-sans text-xs transition-all ${
              selectedGenre === "all"
                ? "bg-primary font-semibold text-primary-foreground"
                : "surface-panel font-medium text-muted-foreground hover:text-foreground"
            }`}
          >
            All Genres
          </button>
          {visibleGenres.map((genre) => {
            const active = selectedGenre === genre.name;
            return (
              <button
                key={genre._id}
                type="button"
                onClick={() => setSelectedGenre(genre.name)}
                className={`rounded-full px-4 py-1.5 font-sans text-xs transition-all ${
                  active
                    ? "bg-primary font-semibold text-primary-foreground"
                    : "surface-panel font-medium text-muted-foreground hover:text-foreground"
                }`}
              >
                {genre.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Asymmetric Bento-Editorial Index */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
          <Skeleton className="h-64 rounded-2xl lg:col-span-6" />
          <Skeleton className="h-64 rounded-2xl lg:col-span-3" />
          <Skeleton className="h-64 rounded-2xl lg:col-span-3" />
          <Skeleton className="h-24 rounded-2xl lg:col-span-6" />
          <Skeleton className="h-24 rounded-2xl lg:col-span-6" />
        </div>
      ) : filteredMovies.length === 0 ? (
        <div className="surface-panel rounded-2xl p-10 text-center">
          <p className="font-display text-lg font-bold text-foreground">
            No matching movies in this filter
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try clearing a filter or open the full catalog.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSelectedIndustry("all");
              setSelectedLanguage("all");
              setSelectedYear("all");
              setSelectedGenre("all");
            }}
            className="mt-4 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
          {filteredMovies.map((movie, idx) => {
            const status = getStatusBadge(movie);
            const industry = getMovieIndustryName(movie, industryMap);
            const genreNames = getMovieGenreNames(movie);
            const year = movie.primaryReleaseDate
              ? new Date(movie.primaryReleaseDate).getFullYear()
              : "TBA";
            const monogram = getMonogram(movie.title);
            const grad = TILE_GRADIENTS[idx % TILE_GRADIENTS.length];
            const directorName =
              movie.directors?.[0]?.name ||
              getCreditText(movie.director) ||
              "Studio Feature";

            // Index 0: Featured Wide Tile (6 cols)
            if (idx === 0) {
              return (
                <article
                  key={movie._id}
                  className="group surface-panel relative flex flex-col justify-between gap-6 overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-xl lg:col-span-6"
                >
                  <div
                    className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-25 blur-2xl transition-opacity duration-300 group-hover:opacity-45"
                    style={{ background: grad }}
                  />
                  <div
                    className="absolute inset-x-0 top-0 h-1"
                    style={{ background: grad }}
                  />
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-12 w-12 items-center justify-center rounded-2xl font-display text-base font-bold text-white"
                        style={{ background: grad }}
                      >
                        {monogram}
                      </span>
                      <div>
                        <span
                          className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold"
                          style={{
                            backgroundColor: status.bg,
                            color: status.color,
                          }}
                        >
                          {status.label}
                        </span>
                        <p className="mt-1 font-mono text-xs text-muted-foreground">
                          {year} · {industry}
                          {genreNames[0] ? ` · ${genreNames[0]}` : ""}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={ROUTES.PUBLIC.MOVIE_DETAILS(movie.slug)}
                      aria-label={`View ${movie.title}`}
                      className="elevated-surface flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <BookmarkPlus className="h-4 w-4" />
                    </Link>
                  </div>

                  <div>
                    <Link
                      href={ROUTES.PUBLIC.MOVIE_DETAILS(movie.slug)}
                      className="block font-display text-2xl font-bold text-foreground hover:underline sm:text-3xl"
                    >
                      {movie.title}
                    </Link>
                    <p className="mt-2 line-clamp-2 font-sans text-sm text-muted-foreground">
                      {movie.shortDescription ||
                        movie.synopsis ||
                        "Explore cast credits, theatrical timeline, and verified box-office performance."}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-hairline pt-4">
                    <span className="font-sans text-xs font-semibold text-foreground">
                      Dir. {directorName}
                    </span>
                    {movie.averageRating ? (
                      <span
                        className="inline-flex items-center gap-1 font-mono text-sm font-bold"
                        style={{ color: "var(--accent-coral)" }}
                      >
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {movie.averageRating.toFixed(1)}
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-muted-foreground">
                        {getDaysUntilLabel(movie.primaryReleaseDate) ?? "TBA"}
                      </span>
                    )}
                  </div>
                </article>
              );
            }

            // Index 1 & 2: Compact Vertical Cards (3 cols each)
            if (idx === 1 || idx === 2) {
              return (
                <article
                  key={movie._id}
                  className="group surface-panel relative flex flex-col justify-between gap-5 overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-lg lg:col-span-3"
                >
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-60 transition-opacity group-hover:opacity-100"
                    style={{ background: grad }}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-bold text-white"
                      style={{ background: grad }}
                    >
                      {monogram}
                    </span>
                    <span
                      className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold"
                      style={{
                        backgroundColor: status.bg,
                        color: status.color,
                      }}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div>
                    <Link
                      href={ROUTES.PUBLIC.MOVIE_DETAILS(movie.slug)}
                      className="block font-display text-xl font-bold text-foreground hover:underline"
                    >
                      {movie.title}
                    </Link>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                      {year} · {industry}
                      {genreNames[0] ? ` · ${genreNames[0]}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-hairline pt-3">
                    <div>
                      <span className="block font-sans text-xs font-medium text-foreground">
                        Dir. {directorName}
                      </span>
                      {movie.averageRating ? (
                        <span
                          className="inline-flex items-center gap-1 font-mono text-xs font-semibold"
                          style={{ color: "var(--accent-coral)" }}
                        >
                          <Star className="h-3 w-3 fill-current" />
                          {movie.averageRating.toFixed(1)}
                        </span>
                      ) : (
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {getDaysUntilLabel(movie.primaryReleaseDate) ?? "TBA"}
                        </span>
                      )}
                    </div>
                    <Link
                      href={ROUTES.PUBLIC.MOVIE_DETAILS(movie.slug)}
                      aria-label={`Open ${movie.title}`}
                      className="elevated-surface flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <BookmarkPlus className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            }

            // Index 3 & 4: Wide Horizontal Strips (6 cols each)
            return (
              <article
                key={movie._id}
                className="group surface-panel flex items-center justify-between gap-4 rounded-2xl p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md lg:col-span-6"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-bold text-white"
                    style={{ background: grad }}
                  >
                    {monogram}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        href={ROUTES.PUBLIC.MOVIE_DETAILS(movie.slug)}
                        className="truncate font-display text-lg font-bold text-foreground hover:underline"
                      >
                        {movie.title}
                      </Link>
                      <span
                        className="shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold"
                        style={{
                          backgroundColor: status.bg,
                          color: status.color,
                        }}
                      >
                        {status.label}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                      {year} · {industry} · Dir. {directorName}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  {movie.averageRating ? (
                    <span
                      className="inline-flex items-center gap-1 font-mono text-xs font-semibold"
                      style={{ color: "var(--accent-coral)" }}
                    >
                      <Star className="h-3.5 w-3.5 fill-current" />
                      {movie.averageRating.toFixed(1)}
                    </span>
                  ) : (
                    <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
                      {getDaysUntilLabel(movie.primaryReleaseDate) ?? "TBA"}
                    </span>
                  )}
                  <Link
                    href={ROUTES.PUBLIC.MOVIE_DETAILS(movie.slug)}
                    aria-label={`Open ${movie.title}`}
                    className="elevated-surface flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <BookmarkPlus className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
