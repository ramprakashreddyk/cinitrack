"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Globe2,
  Play,
  RefreshCw,
  Sparkles,
  Star,
} from "lucide-react";
import { useMovieDetails } from "@/hooks/useMovieDetails";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { ROUTES } from "@/config/routes";
import { COLOR_TOKENS } from "@/constants/colors";
import { TYPOGRAPHY } from "@/constants/typography";
import { getEffectiveReleaseBucket } from "@/lib/release-bucket";
import { cn } from "@/lib/utils";
import { PublicShell } from "@/components/shared/public-shell";
import { MovieCard } from "@/components/movies/movie-card";
import { TrailerModal } from "@/components/movies/trailer-modal";
import { WatchlistButton } from "@/components/movies/watchlist-button";
import { RatingPanel } from "@/components/movies/rating-panel";
import { ReviewsSection } from "@/components/movies/reviews-section";
import { BoxOfficeCard } from "@/components/movies/box-office-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { MovieCreditRecord } from "@/services/client/movie.client";
import type { ReleaseType } from "@/types";

function formatEnumLabel(val: string): string {
  return val
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function formatDate(iso: string | undefined | null): string {
  if (!iso) return "TBA";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "TBA";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase() || "CT";
}

function getTicketBadgeClass(type: ReleaseType): string {
  switch (type) {
    case "THEATRICAL":
      return COLOR_TOKENS.successBadge;
    case "DIGITAL_STREAMING":
      return COLOR_TOKENS.infoBadge;
    case "FESTIVAL_PREMIERE":
      return COLOR_TOKENS.accentBadge;
    case "PHYSICAL_MEDIA":
    default:
      return COLOR_TOKENS.warningBadge;
  }
}

function CreditHighlightCard({
  credit,
  label,
  highlight = false,
}: {
  credit: MovieCreditRecord;
  label: string;
  highlight?: boolean;
}) {
  const person =
    typeof credit.personId === "object" ? credit.personId : null;
  if (!person) return null;

  return (
    <Link
      href={ROUTES.PUBLIC.PERSON_PROFILE(person._id)}
      className={cn(
        "flex items-center gap-3 rounded-xl border p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm",
        highlight
          ? "border-primary/30 bg-primary/10 hover:border-primary"
          : "border-border bg-card hover:border-primary/50"
      )}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/15 font-mono text-xs font-bold text-primary">
        {getInitials(person.name)}
      </span>
      <div className="min-w-0">
        <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <p className="truncate font-display text-sm font-bold text-foreground">
          {person.name}
        </p>
      </div>
    </Link>
  );
}

export function MovieDetailsView({ slug }: { slug: string }) {
  const {
    movie,
    releases,
    similarMovies,
    directors,
    musicDirectors,
    otherCredits,
    isLoading,
    error,
    trailerOpen,
    setTrailerOpen,
    reload,
  } = useMovieDetails(slug);
  const { user } = useCurrentUser();
  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  if (isLoading) {
    return (
      <PublicShell>
        <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <Skeleton className="h-72 w-full rounded-2xl" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-4">
              <Skeleton className="h-44 w-full rounded-xl" />
              <Skeleton className="h-44 w-full rounded-xl" />
            </div>
            <div className="space-y-4 lg:col-span-8">
              <Skeleton className="h-44 w-full rounded-xl" />
              <Skeleton className="h-44 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </PublicShell>
    );
  }

  if (error || !movie) {
    return (
      <PublicShell>
        <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-12 sm:px-6">
          <Button asChild variant="ghost" size="sm" className="gap-1.5">
            <Link href={ROUTES.PUBLIC.MOVIES}>
              <ArrowLeft className="h-4 w-4" />
              Back to Discover
            </Link>
          </Button>
          <Alert variant="destructive">
            <AlertDescription className="flex items-center justify-between gap-4">
              <span>{error ?? "Movie not found"}</span>
              <Button variant="outline" size="sm" onClick={reload}>
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      </PublicShell>
    );
  }

  const year = movie.primaryReleaseDate
    ? new Date(movie.primaryReleaseDate).getUTCFullYear()
    : "";
  const industryName =
    movie.filmIndustryId && typeof movie.filmIndustryId === "object"
      ? movie.filmIndustryId.name
      : null;
  const countryCode =
    movie.originCountryId && typeof movie.originCountryId === "object"
      ? movie.originCountryId.code
      : "GL";
  const score =
    movie.averageRating && movie.averageRating > 0
      ? movie.averageRating.toFixed(1)
      : "NR";
  const languages = [
    movie.originalLanguage,
    ...(movie.availableLanguages ?? []).filter(
      (l) => l !== movie.originalLanguage
    ),
  ]
    .map((l) => l.toUpperCase())
    .join(", ");

  const bucket = getEffectiveReleaseBucket(
    movie.primaryReleaseDate,
    movie.globalReleaseStatus
  );
  const bucketLabel =
    bucket === "NOW_SHOWING"
      ? "Now Showing"
      : bucket === "RECENTLY_RELEASED"
        ? "Recently Released"
        : bucket === "UPCOMING"
          ? `Upcoming · ${formatDate(movie.primaryReleaseDate)}`
          : bucket === "OLD"
            ? "Released"
            : formatEnumLabel(bucket);

  const hasTrailer = Boolean(movie.trailerUrl || movie.teaserUrl);

  return (
    <PublicShell>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
        {/* Back Link */}
        <div>
          <Button asChild variant="ghost" size="sm" className="gap-1.5 -ml-2">
            <Link href={ROUTES.PUBLIC.MOVIES}>
              <ArrowLeft className="h-4 w-4" />
              Back to Catalog
            </Link>
          </Button>
        </div>

        {/* 1. Editorial Spotlight Header (Poster-Free) */}
        <section className="relative overflow-hidden rounded-2xl border border-border bg-editorial p-6 text-editorial-foreground shadow-xl sm:p-10">
          <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 flex items-center overflow-hidden pr-8 select-none"
          >
            <span className="font-display text-7xl font-black uppercase leading-none tracking-tighter text-editorial-foreground/[0.04] lg:text-9xl">
              {movie.title}
            </span>
          </div>

          <div className="relative z-10 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge
                className={cn(
                  "gap-1.5 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider",
                  bucket === "UPCOMING"
                    ? "bg-info text-info-foreground"
                    : "bg-primary text-primary-foreground"
                )}
              >
                <Sparkles className="h-3 w-3" />
                {bucketLabel}
              </Badge>

              {industryName && (
                <Badge
                  variant="outline"
                  className="border-editorial-foreground/20 bg-editorial-foreground/5 font-mono text-xs text-editorial-foreground"
                >
                  {industryName} · {countryCode}
                </Badge>
              )}

              {score !== "NR" && (
                <Badge
                  variant="outline"
                  className="gap-1 border-editorial-foreground/20 bg-editorial-foreground/5 text-editorial-foreground"
                >
                  <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                  <span className="font-mono font-bold">{score}</span>
                  <span className="opacity-70">/ 10</span>
                </Badge>
              )}
            </div>

            <div className="space-y-2">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-wider text-primary">
                <span>{formatDate(movie.primaryReleaseDate)}</span>
                {movie.runtime > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {movie.runtime} min
                  </span>
                )}
                <span>{formatEnumLabel(movie.productionType)}</span>
                {languages && <span>{languages}</span>}
                {year && <span>{year}</span>}
              </p>

              <h1 className={cn(TYPOGRAPHY.hero, "text-editorial-foreground")}>
                {movie.title}
              </h1>

              {movie.originalTitle && (
                <p className="font-mono text-xs text-editorial-foreground/65">
                  Original Title: {movie.originalTitle}
                </p>
              )}

              {movie.tagline && (
                <p className="text-sm font-medium italic text-primary">
                  &ldquo;{movie.tagline}&rdquo;
                </p>
              )}
            </div>

            <p className="max-w-3xl text-sm leading-relaxed text-editorial-foreground/80 sm:text-base">
              {movie.synopsis}
            </p>

            {/* Genres */}
            {movie.genreIds && movie.genreIds.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {movie.genreIds.map((g) => {
                  const genre =
                    typeof g === "object" ? g : { _id: g, name: "Genre" };
                  return (
                    <Link
                      key={genre._id}
                      href={`${ROUTES.PUBLIC.MOVIES}?genres=${genre._id}`}
                    >
                      <Badge
                        variant="outline"
                        className="border-editorial-foreground/20 bg-editorial-foreground/10 text-editorial-foreground transition-colors hover:border-primary hover:text-primary"
                      >
                        {genre.name}
                      </Badge>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {hasTrailer && (
                <Button
                  type="button"
                  size="lg"
                  onClick={() => setTrailerOpen(true)}
                  className="gap-2 font-semibold"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Watch Trailer
                </Button>
              )}

              <WatchlistButton
                movieId={movie._id}
                isAuthenticated={Boolean(user)}
              />
            </div>
          </div>
        </section>

        {/* 2. 12-Column Content Split */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left 4 Cols: Score, Production Houses, Rating */}
          <aside className="flex flex-col gap-5 lg:sticky lg:top-20 lg:col-span-4">
            <Card className="overflow-hidden border-border bg-card">
              <div className="h-1 w-full bg-gradient-to-r from-primary via-primary/70 to-transparent" />
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    Community Score
                  </CardTitle>
                  <Badge className="bg-primary/15 font-mono text-primary">
                    {score === "NR" ? "Not Rated" : `${score} / 10`}
                  </Badge>
                </div>
              </CardHeader>

              {movie.productionCompanyIds &&
                movie.productionCompanyIds.length > 0 && (
                  <>
                    <Separator />
                    <CardContent className="space-y-2.5 pt-4">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Production Houses
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {movie.productionCompanyIds.map((comp) => {
                          const c =
                            typeof comp === "object"
                              ? comp
                              : { _id: comp, name: comp };
                          return (
                            <Link
                              key={c._id}
                              href={`${ROUTES.PUBLIC.MOVIES}?companyId=${c._id}&companyName=${encodeURIComponent(c.name)}`}
                              className="inline-flex items-center rounded-md border border-primary/25 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                            >
                              {c.name}
                            </Link>
                          );
                        })}
                      </div>
                    </CardContent>
                  </>
                )}
            </Card>

            <RatingPanel movieId={movie._id} isAuthenticated={Boolean(user)} />
          </aside>

          {/* Right 8 Cols: Credits, Releases, Box Office, Reviews */}
          <div className="flex flex-col gap-6 lg:col-span-8">
            {/* Key Crew */}
            <Card className="border-border bg-card">
              <CardHeader className="pb-3">
                <CardTitle className={TYPOGRAPHY.h3}>Key Crew</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {directors.map((d) => (
                  <CreditHighlightCard
                    key={d._id}
                    credit={d}
                    label="Director"
                    highlight
                  />
                ))}
                {musicDirectors.map((m) => (
                  <CreditHighlightCard
                    key={m._id}
                    credit={m}
                    label="Music Director"
                  />
                ))}
                {directors.length === 0 && musicDirectors.length === 0 && (
                  <p className={TYPOGRAPHY.bodySm}>
                    No key crew linked yet.
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Full Cast & Supporting Crew */}
            {otherCredits.length > 0 && (
              <Card className="border-border bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className={TYPOGRAPHY.h3}>
                    Cast &amp; Supporting Crew
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {otherCredits.map((credit) => {
                    const person =
                      typeof credit.personId === "object"
                        ? credit.personId
                        : null;
                    if (!person) return null;

                    return (
                      <Link
                        key={credit._id}
                        href={ROUTES.PUBLIC.PERSON_PROFILE(person._id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-border bg-secondary/50 px-3 py-1.5 text-xs transition-colors hover:border-primary/50 hover:bg-primary/10"
                      >
                        <span className="font-semibold text-foreground">
                          {person.name}
                        </span>
                        <span className="text-muted-foreground">
                          · {credit.characterName || credit.role}
                        </span>
                      </Link>
                    );
                  })}
                </CardContent>
              </Card>
            )}

            {/* Regional Release Schedule */}
            <Card className="border-border bg-card">
              <CardHeader className="pb-3">
                <CardTitle className={cn(TYPOGRAPHY.h3, "flex items-center gap-2")}>
                  <Globe2 className="h-5 w-5 text-primary" />
                  Regional Release Schedule
                </CardTitle>
              </CardHeader>
              <CardContent>
                {releases.length === 0 ? (
                  <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span>Global fallback release:</span>
                    <span className="font-mono font-semibold text-foreground">
                      {formatDate(movie.primaryReleaseDate)} · {bucketLabel}
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {releases.map((rel) => {
                      const c =
                        typeof rel.countryId === "object"
                          ? rel.countryId
                          : { code: "GL", name: "Global" };
                      const dist =
                        rel.distributorId &&
                        typeof rel.distributorId === "object"
                          ? rel.distributorId.name
                          : null;

                      return (
                        <div
                          key={rel._id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/50 p-3.5"
                        >
                          <div className="min-w-0">
                            <p className="font-mono text-xs font-bold text-foreground">
                              {c.code} · {formatEnumLabel(rel.releaseType)}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                              {formatDate(rel.releaseDate)}
                              {rel.streamingPlatform
                                ? ` · ${rel.streamingPlatform}`
                                : dist
                                  ? ` · ${dist}`
                                  : ""}
                            </p>
                          </div>

                          <Badge
                            variant="outline"
                            className={cn(
                              "shrink-0 font-mono text-[11px]",
                              getTicketBadgeClass(rel.releaseType)
                            )}
                          >
                            {rel.certification ||
                              formatEnumLabel(rel.releaseStatus)}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            <BoxOfficeCard
              budget={movie.budget}
              grossCollection={movie.grossCollection}
              currency={movie.currency}
              boxOfficeVerdict={movie.boxOfficeVerdict}
            />

            <ReviewsSection
              movieId={movie._id}
              isAuthenticated={Boolean(user)}
              currentUserId={user?._id}
              isAdmin={isAdmin}
            />
          </div>
        </div>

        {/* 3. Similar Movies (Poster-Free Editorial Cards) */}
        {similarMovies.length > 0 && (
          <section className="space-y-4 pt-4">
            <h2 className={TYPOGRAPHY.h2}>Similar Movies</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {similarMovies.slice(0, 6).map((sim) => (
                <MovieCard
                  key={sim._id}
                  movie={sim}
                  showDate
                  onWatchTrailer={() => setTrailerOpen(true)}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Trailer Lightbox */}
      <TrailerModal
        open={trailerOpen}
        onOpenChange={setTrailerOpen}
        title={movie.title}
        trailerUrl={movie.trailerUrl ?? movie.teaserUrl}
      />
    </PublicShell>
  );
}
