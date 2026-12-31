import Link from "next/link";
import { getFilteredMovies, type MovieSortOption } from "@/lib/movies";
import { MOVIE_LANGUAGES } from "@/lib/db/models/movie.model";
import { isLoggedIn } from "@/lib/session";
import { formatMonthLabel, type MovieReleaseStatus } from "@/lib/dates";
import { formatCrore, moviesToCsvRows } from "@/lib/format";
import { parsePageParam, parseStringParam } from "@/lib/pagination";
import { ExportCsvButton } from "@/components/export-csv-button";
import { StaggerItem, StaggerList } from "@/components/motion-primitives";
import { MovieCard } from "@/components/movie-card";
import { MoviesFilterBar } from "@/components/movies-filter-bar";
import { PaginationControls } from "@/components/pagination-controls";
import { SyncMoviesButton } from "@/components/sync-movies-button";
import { WeeklyImportModal } from "@/components/weekly-import-modal";
import { Button } from "@/components/ui/button";

const MOVIES_PER_PAGE = 12;

const VALID_STATUSES = new Set(["all", "now-showing", "upcoming", "released", "ott"]);
const VALID_SORTS = new Set([
  "release-desc",
  "release-asc",
  "revenue-desc",
  "target-desc",
]);

export default async function MoviesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const page = parsePageParam(resolved.page);
  const query = parseStringParam(resolved.q);
  const rawStatus = parseStringParam(resolved.status) || "all";
  const status = (
    VALID_STATUSES.has(rawStatus) ? rawStatus : "all"
  ) as "all" | MovieReleaseStatus | "ott";
  const month = parseStringParam(resolved.month) || "all";
  const language = parseStringParam(resolved.language) || "all";
  const rawSort = parseStringParam(resolved.sort) || "release-desc";
  const sort = (
    VALID_SORTS.has(rawSort) ? rawSort : "release-desc"
  ) as MovieSortOption;

  const [result, loggedIn] = await Promise.all([
    getFilteredMovies({
      page,
      limit: MOVIES_PER_PAGE,
      query,
      status,
      month,
      language,
      sort,
    }),
    isLoggedIn(),
  ]);

  const monthOptions = result.availableMonths.map((value) => ({
    value,
    label: formatMonthLabel(value),
  }));

  const preservedParams: Record<string, string | undefined> = {
    q: query || undefined,
    status: status !== "all" ? status : undefined,
    month: month !== "all" ? month : undefined,
    language: language !== "all" ? language : undefined,
    sort: sort !== "release-desc" ? sort : undefined,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold sm:text-2xl">All Movies</h1>
          <p className="mt-0.5 text-sm text-neutral-500">
            {result.total} {result.total === 1 ? "movie" : "movies"} matched
            {result.totalRevenue > 0 && (
              <>
                {" "}
                • Total revenue:{" "}
                <span className="font-semibold text-emerald-700">
                  {formatCrore(result.totalRevenue)}
                </span>
              </>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExportCsvButton
            rows={moviesToCsvRows(result.items)}
            filename="movies-page.csv"
          />
          {loggedIn && (
            <>
              <SyncMoviesButton />
              <WeeklyImportModal />
              <Button
                asChild
                className="rounded-full bg-linear-to-r from-indigo-600 to-violet-600 shadow-sm shadow-indigo-900/20 hover:from-indigo-500 hover:to-violet-500"
              >
                <Link href="/movies/add">+ Add movie</Link>
              </Button>
            </>
          )}
        </div>
      </div>

      <MoviesFilterBar
        query={query}
        status={status}
        month={month}
        language={language}
        sort={sort}
        monthOptions={monthOptions}
        languages={MOVIE_LANGUAGES}
      />

      {result.items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-300 bg-white/50 p-8 text-center text-sm text-neutral-500">
          No movies match your current filters.
        </p>
      ) : (
        <>
          <StaggerList className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {result.items.map((movie) => (
              <StaggerItem key={movie.id}>
                <MovieCard movie={movie} loggedIn={loggedIn} />
              </StaggerItem>
            ))}
          </StaggerList>
          <PaginationControls
            basePath="/movies"
            page={result.page}
            totalPages={result.totalPages}
            total={result.total}
            limit={result.limit}
            searchParams={preservedParams}
          />
        </>
      )}
    </div>
  );
}
