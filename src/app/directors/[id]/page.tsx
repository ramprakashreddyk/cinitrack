import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clapperboard, TrendingUp, Trophy } from "lucide-react";
import { getDirectorFilmography } from "@/lib/movies";
import { isLoggedIn } from "@/lib/session";
import { getMovieReleaseStatus } from "@/lib/dates";
import {
  formatCrore,
  getResolvedVerdictKey,
  moviesToCsvRows,
  VERDICT_META,
} from "@/lib/format";
import { paginateArray, parsePageParam, parseStringParam } from "@/lib/pagination";
import { MOVIE_VERDICTS } from "@/lib/db/models/movie.model";
import { DirectorBulkAdd } from "@/components/director-bulk-add";
import { DirectorTmdbImport } from "@/components/director-tmdb-import";
import { ExportCsvButton } from "@/components/export-csv-button";
import { MovieCard } from "@/components/movie-card";
import { PaginationControls } from "@/components/pagination-controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const MOVIES_PER_PAGE = 12;

export default async function DirectorFilmographyPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, resolvedSearch, loggedIn] = await Promise.all([
    params,
    searchParams,
    isLoggedIn(),
  ]);

  const filmography = await getDirectorFilmography(id);
  if (!filmography) {
    notFound();
  }

  const verdictFilter = parseStringParam(resolvedSearch.verdict) || "all";
  const page = parsePageParam(resolvedSearch.page);
  const now = new Date();

  const filteredMovies = filmography.movies.filter((movie) => {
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
    { value: "all", label: "All", count: filmography.totalMovies },
    ...MOVIE_VERDICTS.map((v) => ({
      value: v,
      label: VERDICT_META[v].label,
      count: filmography.verdictCounts[v],
    })).filter((c) => c.count > 0),
    ...(filmography.upcomingCount > 0
      ? [{ value: "upcoming", label: "Upcoming", count: filmography.upcomingCount }]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2 rounded-full">
          <Link href="/directors">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            All Directors
          </Link>
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <ExportCsvButton
            rows={moviesToCsvRows(filteredMovies)}
            filename={`${filmography.director.name.toLowerCase().replace(/\s+/g, "-")}-filmography.csv`}
          />
          {loggedIn && (
            <>
              <DirectorTmdbImport
                personId={filmography.director.id}
                personName={filmography.director.name}
                role="director"
              />
              <Button
                asChild
                variant="outline"
                size="sm"
                className="hidden rounded-full md:inline-flex"
              >
                <Link href="/movies/add">+ Add single movie</Link>
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Director Header & Career Stats */}
      <Card className="overflow-hidden border-white/15 bg-white/4 backdrop-blur-xl">
        <div className="h-1.5 w-full bg-linear-to-r from-indigo-500 via-violet-500 to-cyan-400" />
        <CardContent className="space-y-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Director Filmography
              </p>
              <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
                {filmography.director.name}
              </h1>
            </div>
            {filmography.hitRatePercent != null && (
              <Badge className="rounded-full bg-emerald-500/20 px-3 py-1 text-sm text-emerald-300 border border-emerald-400/30 hover:bg-emerald-500/20">
                {filmography.hitRatePercent}% Hit Rate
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
                  {filmography.totalMovies}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/4 p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
                <Trophy className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-neutral-400">Total Box Office</p>
                <p className="text-lg font-bold text-emerald-400">
                  {filmography.totalBoxOffice > 0
                    ? formatCrore(filmography.totalBoxOffice)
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
                  {filmography.releasedCount}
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
                  {filmography.upcomingCount}
                </p>
              </div>
            </div>
          </div>

          {/* Verdict Breakdown Filter Chips */}
          {filterChips.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
              {filterChips.map((chip) => {
                const active = verdictFilter === chip.value;
                const href =
                  chip.value === "all"
                    ? `/directors/${id}`
                    : `/directors/${id}?verdict=${chip.value}`;
                return (
                  <Link
                    key={chip.value}
                    href={href}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-indigo-500 bg-indigo-600 text-white"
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

      {loggedIn && (
        <DirectorBulkAdd
          directorId={filmography.director.id}
          directorName={filmography.director.name}
        />
      )}

      {/* Filmography Grid */}
      {paged.total === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-300 bg-white/50 p-8 text-center text-sm text-neutral-500">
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
            basePath={`/directors/${id}`}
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
