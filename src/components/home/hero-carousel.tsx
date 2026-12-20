"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Play,
  Star,
} from "lucide-react";
import { ROUTES } from "@/config/routes";
import { formatCompactCurrency } from "@/lib/currency-input";
import { getEffectiveReleaseBucket } from "@/lib/release-bucket";
import type { BannerRecord } from "@/services/client/banner.client";
import type { KeyCreditRef, MovieRecord } from "@/services/client/movie.client";
import { Skeleton } from "@/components/ui/skeleton";

interface HeroSlide {
  id: string;
  title: string;
  monogram: string;
  grad: string;
  statusLabel: string;
  statusTone: "jade" | "coral" | "blue";
  industryLabel: string;
  metaLine: string;
  ratingLabel: string;
  verdictLabel: string | null;
  synopsis: string;
  ctaText: string;
  href: string;
  trailerUrl?: string | null;
  director: KeyCreditRef | null;
  cast: KeyCreditRef[];
}

interface HeroCarouselProps {
  banners: BannerRecord[];
  movies: MovieRecord[];
  industryMap: Map<string, string>;
  isLoading: boolean;
  onWatchTrailer: (title: string, trailerUrl?: string | null) => void;
}

const MONOGRAM_GRADIENTS = [
  "linear-gradient(135deg, #4338CA, #7C3AED, #BE123C)",
  "linear-gradient(135deg, #6D28D9, #BE123C, #1D4ED8)",
  "linear-gradient(135deg, #1D4ED8, #047857, #4338CA)",
  "linear-gradient(135deg, #BE123C, #4338CA, #1D4ED8)",
];

function getMovieMonogram(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
  }
  return title.slice(0, 2).toUpperCase() || "CT";
}

function getMovieIndustry(
  movie: MovieRecord,
  industryMap: Map<string, string>
): string {
  if (movie.filmIndustryId && typeof movie.filmIndustryId === "object") {
    return movie.filmIndustryId.name;
  }
  if (typeof movie.filmIndustryId === "string") {
    return industryMap.get(movie.filmIndustryId) ?? "Global Cinema";
  }
  if (movie.originCountryId && typeof movie.originCountryId === "object") {
    return movie.originCountryId.name;
  }
  return "Global Cinema";
}

function getDirectorCredit(movie: MovieRecord): KeyCreditRef | null {
  if (movie.directors && movie.directors.length > 0) {
    return movie.directors[0];
  }
  if (movie.director && typeof movie.director === "object") {
    return movie.director;
  }
  if (typeof movie.director === "string") {
    return { _id: "", name: movie.director };
  }
  return null;
}

function getCastCredits(movie: MovieRecord): KeyCreditRef[] {
  if (movie.cast && movie.cast.length > 0) {
    return movie.cast.slice(0, 3);
  }
  if (movie.leadActor && typeof movie.leadActor === "object") {
    return [movie.leadActor];
  }
  if (typeof movie.leadActor === "string") {
    return [{ _id: "", name: movie.leadActor }];
  }
  return [];
}

function formatReleaseDateShort(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatRuntime(minutes?: number | null): string | null {
  if (!minutes || minutes <= 0) return null;
  return `${minutes}m`;
}

function getDaysUntil(dateStr?: string | null): number | null {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return null;
  const diff = Math.ceil((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : null;
}

export function HeroCarousel({
  banners,
  movies,
  industryMap,
  isLoading,
  onWatchTrailer,
}: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const slides: HeroSlide[] = useMemo(() => {
    const movieMap = new Map(movies.map((m) => [m._id, m]));

    const buildMovieSlide = (
      movie: MovieRecord,
      idx: number,
      override?: { id?: string; title?: string; subtitle?: string; ctaText?: string }
    ): HeroSlide => {
      const bucket = getEffectiveReleaseBucket(
        movie.primaryReleaseDate,
        movie.globalReleaseStatus
      );
      const industry = getMovieIndustry(movie, industryMap);
      const lang = movie.originalLanguage;
      const industryLabel = lang ? `${industry} · ${lang}` : industry;

      let statusLabel = "RELEASED";
      let statusTone: "jade" | "coral" | "blue" = "blue";

      if (bucket === "NOW_SHOWING") {
        statusLabel = "NOW SHOWING";
        statusTone = "jade";
      } else if (bucket === "UPCOMING") {
        const days = getDaysUntil(movie.primaryReleaseDate);
        statusLabel = days ? `COMING SOON · ${days} DAYS` : "COMING SOON";
        statusTone = "coral";
      } else if (movie.boxOfficeVerdict) {
        statusLabel = `RELEASED · ${movie.boxOfficeVerdict.toUpperCase()}`;
        statusTone = "blue";
      }

      const genreNames = (movie.genreIds ?? [])
        .map((g) => (typeof g === "object" && g !== null ? g.name : null))
        .filter(Boolean)
        .slice(0, 2)
        .join(", ");

      const metaParts = [
        formatReleaseDateShort(movie.primaryReleaseDate),
        formatRuntime(movie.runtime),
        genreNames || null,
      ].filter(Boolean);

      const ratingLabel = movie.averageRating
        ? `★ ${movie.averageRating.toFixed(1)} / 10${
            movie.ratingCount ? ` · ${movie.ratingCount.toLocaleString()} votes` : ""
          }`
        : bucket === "UPCOMING"
        ? "Anticipated Release"
        : "Not Yet Rated";

      const grossStr =
        movie.grossCollection && movie.grossCollection > 0
          ? `Reported Global Gross: ${formatCompactCurrency(
              movie.grossCollection,
              movie.currency || "INR"
            )}`
          : movie.boxOfficeVerdict
          ? `Verdict: ${movie.boxOfficeVerdict}`
          : null;

      return {
        id: override?.id ?? movie._id,
        title: override?.title || movie.title,
        monogram: getMovieMonogram(override?.title || movie.title),
        grad: MONOGRAM_GRADIENTS[idx % MONOGRAM_GRADIENTS.length],
        statusLabel,
        statusTone,
        industryLabel,
        metaLine: metaParts.join(" · ") || "Global Theatrical Catalog",
        ratingLabel,
        verdictLabel: grossStr,
        synopsis:
          override?.subtitle ||
          movie.shortDescription ||
          movie.synopsis ||
          "Explore full cast, release milestones, and verified box-office metrics.",
        ctaText: override?.ctaText || "Explore Movie",
        href: ROUTES.PUBLIC.MOVIE_DETAILS(movie.slug),
        trailerUrl: movie.trailerUrl || movie.teaserUrl,
        director: getDirectorCredit(movie),
        cast: getCastCredits(movie),
      };
    };

    const bannerSlides: HeroSlide[] = banners
      .map((b, idx) => {
        const linkedMovie =
          typeof b.movieId === "string"
            ? movieMap.get(b.movieId)
            : b.movieId && typeof b.movieId === "object"
            ? movieMap.get((b.movieId as { _id: string })._id)
            : undefined;

        if (linkedMovie) {
          return buildMovieSlide(linkedMovie, idx, {
            id: b._id,
            title: b.title || linkedMovie.title,
            subtitle: b.subtitle ?? undefined,
          });
        }

        const fallbackTitle = b.title || "Cinema Spotlight";
        return {
          id: b._id,
          title: fallbackTitle,
          monogram: getMovieMonogram(fallbackTitle),
          grad: MONOGRAM_GRADIENTS[idx % MONOGRAM_GRADIENTS.length],
          statusLabel: "SPOTLIGHT",
          statusTone: "coral" as const,
          industryLabel: "Global Cinema",
          metaLine: "Featured Editorial Edition",
          ratingLabel: "Featured Selection",
          verdictLabel: null,
          synopsis:
            b.subtitle ||
            "Discover featured films, theatrical premieres, and curated box-office milestones.",
          ctaText: "Explore Movies",
          href: b.ctaLink || ROUTES.PUBLIC.MOVIES,
          trailerUrl: null,
          director: null,
          cast: [],
        };
      })
      .slice(0, 5);

    if (bannerSlides.length > 0) return bannerSlides;

    // Fallback: pick up to 3 top movies (preferring Now Showing / Upcoming / Top Rated)
    const prioritized = [...movies].sort((a, b) => {
      const ba = getEffectiveReleaseBucket(a.primaryReleaseDate, a.globalReleaseStatus);
      const bb = getEffectiveReleaseBucket(b.primaryReleaseDate, b.globalReleaseStatus);
      const score = (bucket: string) =>
        bucket === "NOW_SHOWING" ? 3 : bucket === "UPCOMING" ? 2 : 1;
      if (score(bb) !== score(ba)) return score(bb) - score(ba);
      return (b.averageRating ?? 0) - (a.averageRating ?? 0);
    });

    return prioritized.slice(0, 3).map((m, idx) => buildMovieSlide(m, idx));
  }, [banners, movies, industryMap]);

  const totalSlides = slides.length;
  const safeIndex = totalSlides > 0 ? activeIndex % totalSlides : 0;
  const current = slides[safeIndex];

  const nextSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (paused || totalSlides <= 1) return;
    const timer = setInterval(nextSlide, 6500);
    return () => clearInterval(timer);
  }, [paused, totalSlides, nextSlide]);

  if (isLoading) {
    return (
      <section className="hero-mesh relative overflow-hidden pt-10 pb-14 lg:pt-14 lg:pb-16">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 space-y-8">
          <Skeleton className="h-5 w-64" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-8 space-y-5">
              <Skeleton className="h-7 w-72 rounded-full" />
              <Skeleton className="h-20 w-full max-w-2xl" />
              <Skeleton className="h-6 w-80" />
              <Skeleton className="h-16 w-full max-w-xl" />
              <div className="flex gap-3">
                <Skeleton className="h-12 w-40 rounded-full" />
                <Skeleton className="h-12 w-36 rounded-full" />
              </div>
            </div>
            <div className="lg:col-span-4 flex justify-center">
              <Skeleton className="h-64 w-64 rounded-full" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!current) {
    return null;
  }

  const toneVars =
    current.statusTone === "jade"
      ? { bg: "var(--tint-jade)", color: "var(--accent-jade)" }
      : current.statusTone === "coral"
      ? { bg: "var(--tint-coral)", color: "var(--accent-coral)" }
      : { bg: "var(--tint-blue)", color: "var(--accent-blue)" };

  return (
    <section
      aria-label="Featured Movie Spotlight"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="hero-mesh relative overflow-hidden pt-10 pb-14 lg:pt-14 lg:pb-16"
    >
      {/* Subtle Architectural Grid Overlay */}
      <div className="arch-grid pointer-events-none absolute inset-0 opacity-60" />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6">
        {/* Top Editorial Issue Bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-6">
          <div className="flex items-center gap-2.5">
            <span
              className="h-2 w-2 rounded-full animate-pulse"
              style={{ backgroundColor: "var(--accent-coral)" }}
            />
            <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              Global Cinema Spotlight
            </span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
            <span>Zero-Photo Editorial UI</span>
            <span>·</span>
            <span className="font-semibold text-foreground">
              {String(safeIndex + 1).padStart(2, "0")} /{" "}
              {String(totalSlides).padStart(2, "0")}
            </span>
          </div>
        </div>

        <div
          key={current.id}
          className="hero-content-enter grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12"
        >
          {/* Left: Kinetic Typography & Editorial Credits */}
          <div className="flex flex-col gap-6 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider"
                style={{
                  backgroundColor: toneVars.bg,
                  color: toneVars.color,
                }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {current.statusLabel}
              </span>
              <span
                className="rounded-full px-3 py-1 font-mono text-xs font-medium uppercase"
                style={{
                  backgroundColor: "var(--tint-indigo)",
                  color: "var(--accent-indigo)",
                }}
              >
                {current.industryLabel}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {current.metaLine}
              </span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-none tracking-tight text-foreground sm:text-6xl lg:text-7xl">
              {current.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-mono text-xs font-semibold"
                style={{
                  backgroundColor: "var(--tint-coral)",
                  color: "var(--accent-coral)",
                }}
              >
                <Star className="h-3.5 w-3.5 fill-current" />
                {current.ratingLabel.replace(/^★\s*/, "")}
              </span>
              {current.verdictLabel && (
                <span className="font-mono text-xs text-muted-foreground">
                  {current.verdictLabel}
                </span>
              )}
            </div>

            <p className="max-w-2xl font-sans text-base leading-relaxed text-muted-foreground sm:text-lg line-clamp-3">
              {current.synopsis}
            </p>

            {(current.director || current.cast.length > 0) && (
              <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-y border-hairline py-4 text-sm">
                {current.director && (
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      Directed by
                    </span>
                    {current.director._id ? (
                      <Link
                        href={ROUTES.PUBLIC.PERSON_PROFILE(
                          current.director._id
                        )}
                        className="font-semibold text-foreground underline decoration-primary/50 underline-offset-4 hover:text-primary"
                      >
                        {current.director.name}
                      </Link>
                    ) : (
                      <span className="font-semibold text-foreground">
                        {current.director.name}
                      </span>
                    )}
                  </div>
                )}

                {current.cast.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      Lead Cast
                    </span>
                    <span className="flex flex-wrap items-center gap-2">
                      {current.cast.map((actor, idx) => (
                        <span key={`${actor.name}-${idx}`} className="flex items-center gap-2">
                          {idx > 0 && (
                            <span className="text-muted-foreground">·</span>
                          )}
                          {actor._id ? (
                            <Link
                              href={ROUTES.PUBLIC.PERSON_PROFILE(actor._id)}
                              className="text-foreground hover:underline"
                            >
                              {actor.name}
                            </Link>
                          ) : (
                            <span className="text-foreground">{actor.name}</span>
                          )}
                        </span>
                      ))}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Sleek Pill CTAs */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={current.href}
                className="inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 font-sans text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                style={{
                  background:
                    "linear-gradient(135deg, var(--accent-indigo), var(--accent-blue))",
                }}
              >
                <span>{current.ctaText}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <button
                type="button"
                onClick={() =>
                  onWatchTrailer(current.title, current.trailerUrl)
                }
                className="surface-panel inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-sans text-sm font-semibold text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-sm"
              >
                <Play
                  className="h-4 w-4 fill-current"
                  style={{ color: "var(--accent-coral)" }}
                />
                <span>Watch Trailer</span>
              </button>
            </div>
          </div>

          {/* Right: Sculptural Kinetic Monogram Disc */}
          <div className="flex flex-col items-center gap-6 lg:col-span-4 lg:items-end">
            <div className="animate-float-slow relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
              {/* Ambient colored aura behind the disc */}
              <div
                className="pointer-events-none absolute inset-6 rounded-full opacity-35 blur-2xl"
                style={{ background: current.grad }}
              />
              <svg
                className="orbit-spin absolute inset-0 h-full w-full"
                viewBox="0 0 280 280"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="140"
                  cy="140"
                  r="134"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeDasharray="6 8"
                  style={{ color: "var(--accent-indigo)", opacity: 0.4 }}
                />
                <circle
                  cx="140"
                  cy="6"
                  r="4.5"
                  fill="currentColor"
                  style={{ color: "var(--accent-coral)" }}
                />
              </svg>
              <svg
                className="orbit-spin-reverse absolute inset-0 h-full w-full"
                viewBox="0 0 280 280"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="140"
                  cy="140"
                  r="116"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="2 6"
                  style={{ color: "var(--accent-coral)", opacity: 0.45 }}
                />
                <circle
                  cx="256"
                  cy="140"
                  r="3.5"
                  fill="currentColor"
                  style={{ color: "var(--accent-indigo)" }}
                />
              </svg>

              <Link
                href={current.href}
                className="group relative flex h-40 w-40 flex-col items-center justify-center rounded-full text-white shadow-2xl transition-transform duration-300 hover:scale-105 sm:h-44 sm:w-44"
                style={{ background: current.grad }}
              >
                <span className="font-display text-5xl font-bold leading-none tracking-tighter">
                  {current.monogram}
                </span>
                <span className="mt-2 font-mono text-[10px] uppercase tracking-widest opacity-90">
                  Spotlight
                </span>
              </Link>
            </div>

            {totalSlides > 1 && (
              <div className="flex w-full max-w-[280px] items-center gap-3">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous featured movie"
                  className="surface-panel flex h-9 w-9 items-center justify-center rounded-full text-foreground hover:border-primary/60"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div
                  className="flex flex-1 items-center gap-2"
                  aria-label="Slide progress"
                >
                  {slides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className="h-1.5 flex-1 rounded-full transition-all"
                      style={{
                        backgroundColor:
                          idx === safeIndex
                            ? "var(--accent-indigo)"
                            : "var(--border-hairline)",
                      }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next featured movie"
                  className="surface-panel flex h-9 w-9 items-center justify-center rounded-full text-foreground hover:border-primary/60"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
