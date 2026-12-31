import Link from "next/link";
import { ArrowLeft, Calendar, Clapperboard, TrendingUp, Trophy } from "lucide-react";
import { MOVIE_VERDICTS } from "@/lib/db/models/movie.model";
import { getMovieReleaseStatus } from "@/lib/dates";
import { formatCrore, getResolvedVerdictKey, VERDICT_META } from "@/lib/format";
import type { EntityFilmography } from "@/lib/movies";
import { paginateArray } from "@/lib/pagination";
import { MovieCard } from "@/components/movie-card";
import { PaginationControls } from "@/components/pagination-controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const MOVIES_PER_PAGE = 12;

export function FilmographyBrowser({
  profile,
  kindLabel,
  backHref,
  backLabel,
  basePath,
  verdictFilter,
  page,
  loggedIn,
}: {
  profile: EntityFilmography;
  kindLabel: string;
  backHref: string;
  backLabel: string;
  basePath: string;
  verdictFilter: string;
  page: number;
  loggedIn: boolean;
}) {
  const now = new Date();
  const filteredMovies = profile.movies.filter((movie) => {
    if (verdictFilter === "all") return true;
    if (verdictFilter === "upcoming") {
      return getMovieReleaseStatus(movie.releaseDate, now).status === "upcoming";
    }
    const resolved = getResolvedVerdictKey(
      movie.targetCollection,
      movie.achievedCollection,
      movie.verdict
    );
    return resolved === verdictFilter;
  });

  const paged = paginateArray(filteredMovies, page, MOVIES_PER_PAGE);

  const filterChips: { value: string; label: string; count: number }[] = [
    { value: "all", label: "All", count: profile.totalMovies },
    ...MOVIE_VERDICTS.map((v) => ({
      value: v,
      label: VERDICT_META[v].label,
      count: profile.verdictCounts[v],
    })).filter((c) => c.count > 0),
    ...(profile.upcomingCount > 0
      ? [{ value: "upcoming", label: "Upcoming", count: profile.upcomingCount }]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2 rounded-full">
          <Link href={backHref}>
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            {backLabel}
          </Link>
        </Button>
      </div>

      <Card className="overflow-hidden border-white/15 bg-white/4 backdrop-blur-xl">
        <div className="h-1.5 w-full bg-linear-to-r from-indigo-500 via-violet-500 to-cyan-400" />
        <CardContent className="space-y-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                {kindLabel}
              </p>
              <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
                {profile.entity.name}
              </h1>
            </div>
            {profile.hitRatePercent != null && (
              <Badge className="rounded-full border border-emerald-400/30 bg-emerald-500/20 px-3 py-1 text-sm text-emerald-300 hover:bg-emerald-500/20">
                {profile.hitRatePercent}% Hit Rate
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/4 p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
                <Clapperboard className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-neutral-400">Total Films</p>
                <p className="text-lg font-bold text-white">
                  {profile.totalMovies}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/4 p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <Trophy className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-neutral-400">Total Box Office</p>
                <p className="text-lg font-bold text-emerald-400">
                  {profile.totalBoxOffice > 0
                    ? formatCrore(profile.totalBoxOffice)
                    : "—"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/4 p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-neutral-400">Released</p>
                <p className="text-lg font-bold text-white">
                  {profile.releasedCount}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/4 p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-neutral-400">Upcoming</p>
                <p className="text-lg font-bold text-white">
                  {profile.upcomingCount}
                </p>
              </div>
            </div>
          </div>

          {filterChips.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
              {filterChips.map((chip) => {
                const active = verdictFilter === chip.value;
                const href =
                  chip.value === "all"
                    ? basePath
                    : `${basePath}?verdict=${chip.value}`;
                return (
                  <Link
                    key={chip.value}
                    href={href}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-white/15 bg-white/5 text-neutral-200 hover:border-indigo-400/50 hover:bg-white/10"
                    }`}
                  >
                    <span>{chip.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[11px] ${
                        active ? "bg-white/20 text-white" : "bg-white/10 text-neutral-300"
                      }`}
                    >
                      {chip.count}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {paged.total === 0 ? (
        <p className="rounded-2xl border border-dashed border-white/15 bg-white/4 p-8 text-center text-sm text-neutral-400">
          No movies found for this filter.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {paged.items.map((movie) => (
              <MovieCard key={movie.id} movie={movie} loggedIn={loggedIn} />
            ))}
          </div>
          <PaginationControls
            basePath={basePath}
            page={paged.page}
            totalPages={paged.totalPages}
            total={paged.total}
            limit={paged.limit}
            searchParams={verdictFilter !== "all" ? { verdict: verdictFilter } : {}}
          />
        </>
      )}
    </div>
  );
}
