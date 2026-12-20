"use client";

import Link from "next/link";
import { ArrowLeft, Eye, Film, CheckCircle2 } from "lucide-react";
import { useMoviePreview } from "@/hooks/useMoviePreview";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";

function formatEnumLabel(val: string): string {
  return val
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function MoviePreview({ movieId }: { movieId: string }) {
  const { movie, credits, releases, isLoading, isPublishing, error, publishNow } =
    useMoviePreview(movieId);

  if (isLoading) {
    return (
      <div className="space-y-6 pb-24">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="space-y-4 pb-24">
        <Link
          href={ROUTES.ADMIN.MOVIES}
          className={cn(
            TYPOGRAPHY.meta,
            "inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
          )}
        >
          <ArrowLeft className="h-4 w-4" />
          Movies Inventory
        </Link>
        <Alert variant="destructive">
          <AlertDescription>{error ?? "Movie not found"}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const isPublished = movie.publicationStatus === "PUBLISHED";
  const industryName =
    movie.filmIndustryId && typeof movie.filmIndustryId === "object"
      ? movie.filmIndustryId.name
      : typeof movie.originCountryId === "object"
        ? movie.originCountryId.name
        : "Global Cinema";

  const releaseYear = movie.primaryReleaseDate
    ? new Date(movie.primaryReleaseDate).getUTCFullYear()
    : "";

  const directors = credits
    .filter((c) => c.department === "DIRECTING")
    .map((c) =>
      typeof c.personId === "object" ? c.personId.name : String(c.personId)
    );

  const languages = [
    movie.originalLanguage,
    ...(movie.availableLanguages ?? []).filter(
      (l) => l !== movie.originalLanguage
    ),
  ]
    .map((l) => l.toUpperCase())
    .join(", ");

  return (
    <div className="space-y-6 pb-24">
      {/* Status Banner */}
      <div
        className={cn(
          "flex flex-col gap-4 rounded-2xl border px-5 py-4 sm:flex-row sm:items-center sm:justify-between",
          isPublished
            ? "border-primary/30 bg-primary/10"
            : "border-amber-500/30 bg-amber-500/10"
        )}
      >
        <div className="flex items-start gap-3">
          {isPublished ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          ) : (
            <Eye className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
          )}
          <div>
            <p className={cn(TYPOGRAPHY.label, "text-foreground")}>
              {isPublished
                ? "Published Title — Live on Public Discovery"
                : `${formatEnumLabel(movie.publicationStatus)} Movie Preview — Not Yet Visible to Guests`}
            </p>
            <p className={cn(TYPOGRAPHY.bodyXs, "text-muted-foreground")}>
              Verify regional release dates, credits, and artwork before
              publishing.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild variant="outline" className="rounded-full bg-card">
            <Link href={ROUTES.ADMIN.MOVIE_EDIT(movie._id)}>
              Back to Editor
            </Link>
          </Button>
          {!isPublished && (
            <Button
              type="button"
              className="rounded-full"
              disabled={isPublishing}
              onClick={publishNow}
            >
              {isPublishing ? "Publishing..." : "Publish Now"}
            </Button>
          )}
        </div>
      </div>

      {/* Preview Card */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {/* Editorial Typographic Stage */}
        <div className="relative flex min-h-60 items-end overflow-hidden bg-editorial p-6 text-editorial-foreground sm:p-8">
          <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-8 select-none"
          >
            <span className="font-display text-7xl font-black uppercase leading-none tracking-tighter text-editorial-foreground/[0.05]">
              {movie.title}
            </span>
          </div>

          <div className="relative z-10 flex flex-col gap-4">
            <div className="space-y-2 text-editorial-foreground">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className={cn(
                    TYPOGRAPHY.meta,
                    "rounded-full border-white/25 bg-white/15 font-mono text-white"
                  )}
                >
                  {industryName.toUpperCase()}
                  {releaseYear ? ` · ${releaseYear}` : ""}
                </Badge>
                <Badge
                  variant="outline"
                  className={cn(
                    TYPOGRAPHY.meta,
                    "rounded-full border-white/25 bg-white/15 font-mono text-white"
                  )}
                >
                  {movie.runtime} MIN
                </Badge>
              </div>

              <h1 className={cn(TYPOGRAPHY.hero, "text-white")}>
                {movie.title}
              </h1>

              <p className={cn(TYPOGRAPHY.bodySm, "text-white/80")}>
                {directors.length > 0
                  ? `Directed by ${directors.join(", ")} · `
                  : ""}
                {languages}
              </p>
            </div>
          </div>
        </div>

        {/* Details Body */}
        <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div>
              <h2 className={cn(TYPOGRAPHY.h4, "text-foreground")}>
                Synopsis
              </h2>
              <p
                className={cn(
                  TYPOGRAPHY.bodySm,
                  "mt-2 leading-relaxed text-muted-foreground"
                )}
              >
                {movie.synopsis}
              </p>
            </div>

            <div>
              <h2 className={cn(TYPOGRAPHY.h4, "text-foreground")}>
                Cast &amp; Crew
              </h2>
              {credits.length === 0 ? (
                <p
                  className={cn(
                    TYPOGRAPHY.bodyXs,
                    "mt-2 text-muted-foreground"
                  )}
                >
                  No cast or crew credits linked yet.
                </p>
              ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                  {credits.map((c) => {
                    const name =
                      typeof c.personId === "object"
                        ? c.personId.name
                        : String(c.personId);
                    const detail = c.characterName || c.role;
                    return (
                      <span
                        key={c._id}
                        className={cn(
                          TYPOGRAPHY.bodyXs,
                          "rounded-full border border-border bg-secondary/60 px-3.5 py-1.5 text-foreground"
                        )}
                      >
                        {name}
                        {detail ? ` · ${detail}` : ""}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-xl border border-border bg-muted/40 p-5">
              <h2 className={cn(TYPOGRAPHY.h4, "text-foreground")}>
                Country Releases
              </h2>
              {releases.length === 0 ? (
                <p
                  className={cn(
                    TYPOGRAPHY.bodyXs,
                    "mt-3 text-muted-foreground"
                  )}
                >
                  Global fallback: {formatEnumLabel(movie.globalReleaseStatus)}
                </p>
              ) : (
                <div className="mt-3 divide-y divide-border">
                  {releases.map((rel) => {
                    const code =
                      typeof rel.countryId === "object"
                        ? rel.countryId.code
                        : "GL";
                    return (
                      <div
                        key={rel._id}
                        className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                      >
                        <span
                          className={cn(
                            TYPOGRAPHY.meta,
                            "font-mono text-foreground"
                          )}
                        >
                          {code} · {formatEnumLabel(rel.releaseType)}
                        </span>
                        <span
                          className={cn(
                            TYPOGRAPHY.meta,
                            "font-mono text-muted-foreground"
                          )}
                        >
                          {rel.certification ||
                            formatEnumLabel(rel.releaseStatus)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
