import Link from "next/link";
import type { Movie } from "@/lib/movies";
import { getMovieReleaseStatus } from "@/lib/dates";
import {
  formatDate,
  getResolvedVerdictKey,
  getVerdictBadge,
  VERDICT_META,
} from "@/lib/format";
import { CollectionBar } from "@/components/collection-bar";
import { QuickCollectionModal } from "@/components/quick-collection-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function CastRow({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) {
  if (!value) return null;
  return (
    <p className="truncate text-sm text-neutral-600">
      <span className="text-neutral-400">{label}:</span>{" "}
      {href ? (
        <Link
          href={href}
          className="font-medium text-indigo-700 hover:underline"
        >
          {value}
        </Link>
      ) : (
        value
      )}
    </p>
  );
}

export function MovieCard({
  movie,
  loggedIn,
}: {
  movie: Movie;
  loggedIn: boolean;
}) {
  const { status, dayNumber } = getMovieReleaseStatus(movie.releaseDate);
  const verdictKey = getResolvedVerdictKey(
    movie.targetCollection,
    movie.achievedCollection,
    movie.verdict
  );
  const verdict = getVerdictBadge(
    movie.targetCollection,
    movie.achievedCollection,
    movie.verdict
  );

  const cardTheme = verdictKey
    ? VERDICT_META[verdictKey].cardClassName
    : status === "now-showing"
      ? "border-indigo-200/80 bg-linear-to-b from-indigo-50/35 to-white"
      : status === "upcoming"
        ? "border-amber-200/70 bg-linear-to-b from-amber-50/25 to-white"
        : "";

  const barTheme = verdictKey
    ? VERDICT_META[verdictKey].barClassName
    : status === "upcoming"
      ? "from-amber-400 via-amber-500 to-orange-500"
      : "from-indigo-500 via-violet-500 to-fuchsia-500";

  return (
    <Card
      className={`group flex h-full flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-900/10 ${cardTheme}`}
    >
      <div
        className={`h-1.5 w-full bg-linear-to-r opacity-85 transition-opacity group-hover:opacity-100 ${barTheme}`}
      />
      <CardContent className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/movies/${movie.id}`}
              className="block truncate text-lg font-semibold text-neutral-900 transition-colors hover:text-indigo-600"
            >
              {movie.title}
            </Link>
            <div className="mt-0.5 flex flex-wrap items-center gap-2">
              <p className="text-sm text-neutral-500">{formatDate(movie.releaseDate)}</p>
              {status === "now-showing" && dayNumber != null && (
                <Badge
                  variant="outline"
                  className="border-indigo-200 bg-indigo-50 text-[11px] text-indigo-700"
                >
                  Day {dayNumber} of 5
                </Badge>
              )}
              {status === "upcoming" && (
                <Badge
                  variant="outline"
                  className="border-amber-200 bg-amber-50 text-[11px] text-amber-700"
                >
                  Upcoming
                </Badge>
              )}
              {verdict && (
                <Badge variant="outline" className={`text-[11px] ${verdict.className}`}>
                  {verdict.label}
                </Badge>
              )}
            </div>
          </div>
          {loggedIn && (
            <div className="flex shrink-0 items-center gap-1.5">
              {status === "now-showing" && (
                <QuickCollectionModal movieId={movie.id} movieTitle={movie.title} />
              )}
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-7 rounded-full border-indigo-200 px-2.5 text-xs text-indigo-700 hover:border-indigo-600 hover:bg-indigo-600 hover:text-white"
              >
                <Link href={`/movies/edit/${movie.id}`}>Edit</Link>
              </Button>
            </div>
          )}
        </div>

        <div className="mt-3 space-y-0.5">
          <CastRow
            label="Director"
            value={movie.director}
            href={movie.directorId ? `/directors/${movie.directorId}` : undefined}
          />
          <CastRow
            label="Actor"
            value={movie.actor}
            href={movie.actorId ? `/people/${movie.actorId}` : undefined}
          />
          <CastRow
            label="Actress"
            value={movie.actress}
            href={movie.actressId ? `/people/${movie.actressId}` : undefined}
          />
          <CastRow
            label="Production"
            value={movie.productionHouse}
            href={
              movie.productionHouseId
                ? `/studios/${movie.productionHouseId}`
                : undefined
            }
          />
          {movie.language && (
            <div className="pt-1">
              <Badge variant="outline" className="text-[10px] text-neutral-500">
                {movie.language}
              </Badge>
            </div>
          )}
        </div>

        <div className="mt-auto pt-3">
          <CollectionBar target={movie.targetCollection} achieved={movie.achievedCollection} />
        </div>
      </CardContent>
    </Card>
  );
}
