"use client";

import Link from "next/link";
import { ArrowUpRight, Calendar, Clock, Play, Star } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { getVerdictStyle } from "@/lib/box-office-verdict";
import { formatCompactCurrency } from "@/lib/currency-input";
import { getEffectiveReleaseBucket } from "@/lib/release-bucket";
import { cn } from "@/lib/utils";
import type { MovieRecord } from "@/services/client/movie.client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export { formatCompactCurrency };

export function formatReleaseDate(iso?: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function getIndustryName(
  movie: MovieRecord,
  industryMap?: Map<string, string>
): string | null {
  if (movie.filmIndustryId && typeof movie.filmIndustryId === "object") {
    return movie.filmIndustryId.name;
  }
  if (typeof movie.filmIndustryId === "string" && industryMap) {
    return industryMap.get(movie.filmIndustryId) ?? null;
  }
  if (movie.originCountryId && typeof movie.originCountryId === "object") {
    return movie.originCountryId.name;
  }
  return null;
}

function getRelativeDayLabel(iso?: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  const todayMs = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  const relMs = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const diffDays = Math.round((relMs - todayMs) / 86_400_000);

  if (diffDays === 0) return "Releasing Today";
  if (diffDays === 1) return "Tomorrow";
  if (diffDays > 1 && diffDays <= 30) return `In ${diffDays}d`;
  if (diffDays < 0 && diffDays >= -10) return `${Math.abs(diffDays)}d ago`;
  return null;
}

function getBucketAccent(bucket: ReturnType<typeof getEffectiveReleaseBucket>) {
  switch (bucket) {
    case "NOW_SHOWING":
      return {
        strip: "bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500",
        pill: "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
      };
    case "UPCOMING":
      return {
        strip: "bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500",
        pill: "border-sky-500/30 bg-sky-500/15 text-sky-700 dark:text-sky-300",
      };
    case "RECENTLY_RELEASED":
      return {
        strip: "bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500",
        pill: "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
      };
    default:
      return {
        strip: "bg-gradient-to-r from-primary via-primary/70 to-transparent",
        pill: "border-border bg-secondary text-secondary-foreground",
      };
  }
}

interface MovieCardProps {
  movie: MovieRecord;
  industryMap?: Map<string, string>;
  rank?: number;
  badgeText?: string;
  showDate?: boolean;
  showCollection?: boolean;
  onWatchTrailer?: (title: string, trailerUrl?: string | null) => void;
}

export function MovieCard({
  movie,
  industryMap,
  rank,
  badgeText,
  showDate = false,
  showCollection = false,
  onWatchTrailer,
}: MovieCardProps) {
  const trailer = movie.trailerUrl || movie.teaserUrl;
  const industry = getIndustryName(movie, industryMap);
  const year = movie.primaryReleaseDate
    ? new Date(movie.primaryReleaseDate).getUTCFullYear()
    : null;
  const formattedDate = showDate
    ? formatReleaseDate(movie.primaryReleaseDate)
    : null;
  const relativeDay = getRelativeDayLabel(movie.primaryReleaseDate);
  const collectionText =
    showCollection || movie.grossCollection
      ? formatCompactCurrency(movie.grossCollection, movie.currency)
      : null;

  const verdictStyle = getVerdictStyle(movie.boxOfficeVerdict);
  const bucket = getEffectiveReleaseBucket(
    movie.primaryReleaseDate,
    movie.globalReleaseStatus
  );
  const bucketAccent = getBucketAccent(bucket);

  return (
    <Card
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-lg",
        verdictStyle?.cardBorderClass
      )}
    >
      {/* Top Colorful Accent Strip */}
      <div
        className={cn(
          "h-1.5 w-full",
          verdictStyle ? verdictStyle.stripClass : bucketAccent.strip
        )}
      />

      <CardContent className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-2.5">
          {/* Status / Verdict / Rating Row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {rank !== undefined && (
                <Badge className="bg-primary px-2 py-0.5 font-mono text-xs font-bold text-primary-foreground">
                  #{rank}
                </Badge>
              )}
              {verdictStyle && (
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[10px] font-bold uppercase tracking-wider",
                    verdictStyle.badgeClass
                  )}
                >
                  {verdictStyle.label}
                </Badge>
              )}
              {relativeDay ? (
                <Badge
                  variant="outline"
                  className={cn(
                    "font-mono text-[10px] font-semibold",
                    bucketAccent.pill
                  )}
                >
                  {relativeDay}
                </Badge>
              ) : badgeText ? (
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[10px] font-semibold uppercase tracking-wider",
                    bucketAccent.pill
                  )}
                >
                  {badgeText}
                </Badge>
              ) : null}
            </div>

            {movie.averageRating !== undefined && movie.averageRating > 0 ? (
              <div className="inline-flex items-center gap-1 rounded-md bg-primary/15 px-2 py-0.5 font-mono text-xs font-bold text-primary">
                <Star className="h-3 w-3 fill-primary text-primary" />
                <span>{movie.averageRating.toFixed(1)}</span>
              </div>
            ) : movie.runtime > 0 ? (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                <Clock className="h-3 w-3" />
                {movie.runtime}m
              </span>
            ) : null}
          </div>

          {/* Title & Essential Release Meta */}
          <div className="space-y-1">
            <Link
              href={ROUTES.PUBLIC.MOVIE_DETAILS(movie.slug)}
              className="group/title flex items-start justify-between gap-2"
            >
              <h3 className="line-clamp-1 font-display text-base font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
                {movie.title}
              </h3>
              <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary group-hover:opacity-100" />
            </Link>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              {formattedDate ? (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-foreground/85">
                  <Calendar className="h-3 w-3 text-primary" />
                  {formattedDate}
                </span>
              ) : year ? (
                <span className="font-mono text-[11px]">{year}</span>
              ) : null}
              {industry && (
                <>
                  <span>·</span>
                  <span className="truncate font-medium text-foreground/80">
                    {industry}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Clickable Director & Lead Star */}
          {(movie.director || movie.leadActor) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {movie.director && (
                <Link
                  href={ROUTES.PUBLIC.PERSON_PROFILE(movie.director._id)}
                  className="inline-block max-w-full truncate rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  Dir. {movie.director.name}
                </Link>
              )}
              {movie.leadActor && (
                <Link
                  href={ROUTES.PUBLIC.PERSON_PROFILE(movie.leadActor._id)}
                  className="inline-block max-w-full truncate rounded-md border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {movie.leadActor.name}
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Bottom Footer: Gross / Trailer + Details */}
        <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2.5">
          <div className="flex items-center gap-2">
            {collectionText && (
              <span className="rounded bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary">
                {collectionText}
              </span>
            )}
            {trailer && onWatchTrailer && (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => onWatchTrailer(movie.title, trailer)}
                className="h-7 gap-1 px-2.5 text-xs"
              >
                <Play className="h-3 w-3 fill-current" />
                Trailer
              </Button>
            )}
            {!collectionText && !(trailer && onWatchTrailer) && (
              <span className="font-mono text-[11px] text-muted-foreground">
                {movie.runtime > 0 ? `${movie.runtime} min` : "Feature"}
              </span>
            )}
          </div>

          <Link
            href={ROUTES.PUBLIC.MOVIE_DETAILS(movie.slug)}
            className="text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
          >
            Details →
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
