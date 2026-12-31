import { Suspense } from "react";
import Link from "next/link";
import {
  Calendar,
  Clapperboard,
  Clock,
  Film,
  Flame,
  Star,
  TrendingUp,
  Trophy,
  Tv,
} from "lucide-react";
import { getAllMovies, extractAvailableMonths } from "@/lib/movies";
import { isLoggedIn } from "@/lib/session";
import {
  formatMonthLabel,
  getCurrentMonthKey,
  getMonthKey,
  getMovieReleaseStatus,
  RELEASE_WINDOW_DAYS,
} from "@/lib/dates";
import { formatCrore, formatDate, getVerdictBadge } from "@/lib/format";
import { MOVIE_LANGUAGES } from "@/lib/movie-constants";
import { paginateArray, parsePageParam, parseStringParam } from "@/lib/pagination";
import { MovieCard } from "@/components/movie-card";
import { MonthFilterSelect } from "@/components/month-filter-select";
import { PaginationControls } from "@/components/pagination-controls";
import { QuickCollectionModal } from "@/components/quick-collection-modal";
import { SyncMoviesButton } from "@/components/sync-movies-button";
import { TrailerModal } from "@/components/trailer-modal";
import { WeeklyImportModal } from "@/components/weekly-import-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const SECTION_LIMIT = 8;

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedParams = await searchParams;
  const [allMovies, loggedIn] = await Promise.all([getAllMovies(), isLoggedIn()]);

  const selectedLang = parseStringParam(resolvedParams.lang) || "all";
  const movies =
    selectedLang !== "all"
      ? allMovies.filter((m) => m.language === selectedLang)
      : allMovies;

  const now = new Date();
  const nowShowing: typeof movies = [];
  const upcoming: typeof movies = [];
  const alreadyReleased: typeof movies = [];

  for (const movie of movies) {
    const { status } = getMovieReleaseStatus(movie.releaseDate, now);
    if (status === "now-showing") {
      nowShowing.push(movie);
    } else if (status === "upcoming") {
      upcoming.push(movie);
    } else {
      alreadyReleased.push(movie);
    }
  }

  nowShowing.sort((a, b) => a.releaseDate.getTime() - b.releaseDate.getTime());
  upcoming.sort((a, b) => a.releaseDate.getTime() - b.releaseDate.getTime());
  alreadyReleased.sort(
    (a, b) => (b.achievedCollection ?? -1) - (a.achievedCollection ?? -1)
  );

  const spotlightMovie =
    nowShowing.find((m) => m.backdropUrl || m.posterUrl) ??
    upcoming.find((m) => m.backdropUrl || m.posterUrl) ??
    nowShowing[0] ??
    upcoming[0] ??
    alreadyReleased.find((m) => m.backdropUrl || m.posterUrl) ??
    null;

  const ottMovies = movies
    .filter((m) => m.ottProviders.some((p) => p.type === "stream"))
    .slice(0, 10);

  const availableMonths = extractAvailableMonths(movies);
  const currentMonth = getCurrentMonthKey(now);
  if (!availableMonths.includes(currentMonth)) {
    availableMonths.unshift(currentMonth);
  }
  const monthOptions = availableMonths.map((value) => ({
    value,
    label: formatMonthLabel(value),
  }));

  const requestedMonth = parseStringParam(resolvedParams.month);
  const selectedMonth =
    requestedMonth && availableMonths.includes(requestedMonth)
      ? requestedMonth
      : availableMonths[0] ?? currentMonth;

  const monthlyMovies = movies.filter(
    (m) => getMonthKey(m.releaseDate) === selectedMonth
  );
  const monthlyTotalRevenue = monthlyMovies.reduce(
    (sum, m) => sum + (m.achievedCollection ?? 0),
    0
  );

  const nowPage = parsePageParam(resolvedParams.nowPage);
  const upcomingPage = parsePageParam(resolvedParams.upcomingPage);
  const releasedPage = parsePageParam(resolvedParams.releasedPage);

  const nowShowingPaged = paginateArray(nowShowing, nowPage, SECTION_LIMIT);
  const upcomingPaged = paginateArray(upcoming, upcomingPage, SECTION_LIMIT);
  const releasedPaged = paginateArray(alreadyReleased, releasedPage, SECTION_LIMIT);

  const preservedParams: Record<string, string | undefined> = {
    lang: selectedLang !== "all" ? selectedLang : undefined,
    month: selectedMonth,
    nowPage: nowShowingPaged.page > 1 ? String(nowShowingPaged.page) : undefined,
    upcomingPage: upcomingPaged.page > 1 ? String(upcomingPaged.page) : undefined,
    releasedPage: releasedPaged.page > 1 ? String(releasedPaged.page) : undefined,
  };

  return (
    <div className="space-y-8">
      {/* Header + Admin Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
            Family Cinema Hub
          </h1>
          <p className="mt-0.5 text-sm text-neutral-500">
            Track {RELEASE_WINDOW_DAYS}-day theatrical runs, upcoming releases, OTT drops &amp; collections.
          </p>
        </div>

        {loggedIn && (
          <div className="flex flex-wrap items-center gap-2">
            <SyncMoviesButton />
            <Suspense fallback={null}>
              <WeeklyImportModal />
            </Suspense>
            <Button
              asChild
              size="sm"
              className="shrink-0 rounded-full bg-linear-to-r from-indigo-600 to-violet-600 px-4 shadow-sm shadow-indigo-900/20 hover:from-indigo-500 hover:to-violet-500"
            >
              <Link href="/movies/add">+ Add movie</Link>
            </Button>
          </div>
        )}
      </div>

      {/* 1-Tap Language Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(["all", ...MOVIE_LANGUAGES] as const).map((lang) => {
          const active = selectedLang === lang;
          const href = lang === "all" ? "/" : `/?lang=${encodeURIComponent(lang)}`;
          return (
            <Link
              key={lang}
              href={href}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-xs"
                  : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50"
              }`}
            >
              {lang === "all" ? "All Languages" : lang}
            </Link>
          );
        })}
      </div>

      {/* Cinematic Spotlight Hero */}
      {spotlightMovie && (
        <div className="relative overflow-hidden rounded-3xl border border-neutral-800/30 bg-neutral-950 text-white shadow-xl">
          {spotlightMovie.backdropUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={spotlightMovie.backdropUrl}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-40"
            />
          ) : (
            <div className="absolute inset-0 bg-linear-to-br from-indigo-950 via-slate-900 to-violet-950" />
          )}
          <div className="absolute inset-0 bg-linear-to-r from-neutral-950 via-neutral-950/80 to-neutral-950/35" />

          <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:gap-7 sm:p-8">
            <Link
              href={`/movies/${spotlightMovie.id}`}
              className="hidden h-48 w-32 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-neutral-900 shadow-2xl sm:block"
            >
              {spotlightMovie.posterUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={spotlightMovie.posterUrl}
                  alt={spotlightMovie.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col justify-between bg-linear-to-br from-indigo-900 to-slate-950 p-3 text-white">
                  <span className="text-[10px] uppercase tracking-wider text-white/60">
                    {spotlightMovie.language ?? "Cinema"}
                  </span>
                  <span className="line-clamp-3 text-sm font-bold leading-snug">
                    {spotlightMovie.title}
                  </span>
                  <span className="text-[10px] text-white/50">Spotlight</span>
                </div>
              )}
            </Link>

            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-indigo-500 text-[11px] text-white hover:bg-indigo-500">
                  <Flame className="mr-1 h-3 w-3" />
                  Spotlight
                </Badge>
                {spotlightMovie.language && (
                  <Badge
                    variant="outline"
                    className="border-white/25 text-[11px] text-neutral-200"
                  >
                    {spotlightMovie.language}
                  </Badge>
                )}
                {spotlightMovie.certification && (
                  <span className="rounded border border-white/30 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-200">
                    {spotlightMovie.certification}
                  </span>
                )}
                {spotlightMovie.tmdbRating != null &&
                  spotlightMovie.tmdbRating > 0 && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
                      <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                      {spotlightMovie.tmdbRating.toFixed(1)}
                    </span>
                  )}
              </div>

              <Link
                href={`/movies/${spotlightMovie.id}`}
                className="block text-2xl font-extrabold tracking-tight hover:text-indigo-300 sm:text-3xl"
              >
                {spotlightMovie.title}
              </Link>

              {spotlightMovie.tagline ? (
                <p className="text-sm italic text-neutral-300">
                  &ldquo;{spotlightMovie.tagline}&rdquo;
                </p>
              ) : spotlightMovie.overview ? (
                <p className="line-clamp-2 max-w-2xl text-sm text-neutral-300">
                  {spotlightMovie.overview}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-300">
                <span>{formatDate(spotlightMovie.releaseDate)}</span>
                {spotlightMovie.runtime != null && spotlightMovie.runtime > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {Math.floor(spotlightMovie.runtime / 60)}h{" "}
                    {spotlightMovie.runtime % 60}m
                  </span>
                )}
                {spotlightMovie.director && (
                  <span>Dir: {spotlightMovie.director}</span>
                )}
                {spotlightMovie.achievedCollection != null && (
                  <span className="font-semibold text-emerald-300">
                    Gross: {formatCrore(spotlightMovie.achievedCollection)}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {spotlightMovie.trailerKey && (
                  <TrailerModal
                    trailerKey={spotlightMovie.trailerKey}
                    movieTitle={spotlightMovie.title}
                    variant="hero"
                  />
                )}
                <Button
                  asChild
                  size="sm"
                  variant="secondary"
                  className="rounded-full"
                >
                  <Link href={`/movies/${spotlightMovie.id}`}>
                    View Details →
                  </Link>
                </Button>
                {loggedIn && (
                  <QuickCollectionModal
                    movieId={spotlightMovie.id}
                    movieTitle={spotlightMovie.title}
                    releaseDate={spotlightMovie.releaseDate}
                    targetCollection={spotlightMovie.targetCollection}
                    dailyCollections={spotlightMovie.dailyCollections}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Compact Pulse Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Link
          href="/movies"
          className="flex items-center gap-3 rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-xs transition-colors hover:border-indigo-300"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Film className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-neutral-500">Tracked Movies</p>
            <p className="text-lg font-bold text-neutral-900">{movies.length}</p>
          </div>
        </Link>

        <a
          href="#now-showing"
          className="flex items-center gap-3 rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-xs transition-colors hover:border-violet-300"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-neutral-500">
              In Theaters ({RELEASE_WINDOW_DAYS}d)
            </p>
            <p className="text-lg font-bold text-neutral-900">
              {nowShowing.length}
            </p>
          </div>
        </a>

        <a
          href="#upcoming"
          className="flex items-center gap-3 rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-xs transition-colors hover:border-amber-300"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-neutral-500">Upcoming</p>
            <p className="text-lg font-bold text-neutral-900">
              {upcoming.length}
            </p>
          </div>
        </a>

        <div className="flex items-center gap-3 rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-xs">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Trophy className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs text-neutral-500">
              {formatMonthLabel(selectedMonth)} Gross
            </p>
            <p className="text-lg font-bold text-emerald-700">
              {formatCrore(monthlyTotalRevenue)}
            </p>
          </div>
        </div>
      </div>

      {/* Section 1: In Theaters Now (20-Day Window) */}
      <section id="now-showing" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-neutral-900 sm:text-xl">
              <Clapperboard className="h-5 w-5 text-indigo-600" />
              In Theaters Now
              <Badge
                variant="secondary"
                className="rounded-full text-xs font-semibold"
              >
                {nowShowing.length} • {RELEASE_WINDOW_DAYS}d run
              </Badge>
            </h2>
          </div>
          <Link
            href="/movies?status=now-showing"
            className="text-xs font-semibold text-indigo-600 hover:underline"
          >
            View all →
          </Link>
        </div>

        {nowShowingPaged.total === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white/60 p-8 text-center text-sm text-neutral-500">
            No movies in their {RELEASE_WINDOW_DAYS}-day theatrical run right now.
          </div>
        ) : (
          <>
            <div className="flex w-full snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0 lg:grid-cols-4">
              {nowShowingPaged.items.map((movie) => (
                <div
                  key={movie.id}
                  className="w-44 shrink-0 snap-start sm:w-auto"
                >
                  <MovieCard movie={movie} loggedIn={loggedIn} />
                </div>
              ))}
            </div>
            <PaginationControls
              basePath="/"
              page={nowShowingPaged.page}
              totalPages={nowShowingPaged.totalPages}
              total={nowShowingPaged.total}
              limit={nowShowingPaged.limit}
              pageParamName="nowPage"
              searchParams={preservedParams}
            />
          </>
        )}
      </section>

      {/* Section 2: Coming Soon */}
      <section id="upcoming" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-neutral-900 sm:text-xl">
            <Calendar className="h-5 w-5 text-amber-500" />
            Coming Soon
            <Badge
              variant="secondary"
              className="rounded-full text-xs font-semibold"
            >
              {upcoming.length}
            </Badge>
          </h2>
          <Link
            href="/calendar"
            className="text-xs font-semibold text-indigo-600 hover:underline"
          >
            Release Calendar →
          </Link>
        </div>

        {upcomingPaged.total === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white/60 p-8 text-center text-sm text-neutral-500">
            No upcoming releases scheduled yet. Use{" "}
            <span className="font-medium text-neutral-700">
              Import This Week
            </span>{" "}
            to add upcoming releases.
          </div>
        ) : (
          <>
            <div className="flex w-full snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0 lg:grid-cols-4">
              {upcomingPaged.items.map((movie) => (
                <div
                  key={movie.id}
                  className="w-44 shrink-0 snap-start sm:w-auto"
                >
                  <MovieCard movie={movie} loggedIn={loggedIn} />
                </div>
              ))}
            </div>
            <PaginationControls
              basePath="/"
              page={upcomingPaged.page}
              totalPages={upcomingPaged.totalPages}
              total={upcomingPaged.total}
              limit={upcomingPaged.limit}
              pageParamName="upcomingPage"
              searchParams={preservedParams}
            />
          </>
        )}
      </section>

      {/* Section 3: Now Streaming on OTT */}
      {ottMovies.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-neutral-900">
              <Tv className="h-4 w-4 text-emerald-600" />
              Now Streaming on OTT (India)
            </h2>
            <Link
              href="/movies?status=released"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Browse all →
            </Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {ottMovies.map((m) => {
              const stream = m.ottProviders.find((p) => p.type === "stream");
              return (
                <Link
                  key={m.id}
                  href={`/movies/${m.id}`}
                  className="group flex w-36 shrink-0 flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="h-44 w-full overflow-hidden bg-neutral-100">
                    {m.posterUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={m.posterUrl}
                        alt={m.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-neutral-400">
                        <Film className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-semibold text-neutral-900">
                      {m.title}
                    </p>
                    {stream && (
                      <p className="mt-0.5 truncate text-[11px] font-medium text-emerald-700">
                        On {stream.name}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Section 4: Top Box Office Leaderboard */}
      <section className="space-y-4 rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-neutral-900">
              <Trophy className="h-5 w-5 text-emerald-600" />
              Box Office Leaderboard
            </h2>
            <p className="text-xs text-neutral-500">
              Past releases ({RELEASE_WINDOW_DAYS}+ days) ranked by total collection
            </p>
          </div>
          <div className="flex items-center gap-2">
            <MonthFilterSelect
              months={monthOptions}
              selectedMonth={selectedMonth}
              basePath="/"
              paramName="month"
              resetParams={["nowPage", "upcomingPage", "releasedPage"]}
            />
            <Link
              href="/leaderboard"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Full board →
            </Link>
          </div>
        </div>

        {releasedPaged.total === 0 ? (
          <p className="rounded-xl border border-dashed border-neutral-200 p-6 text-center text-sm text-neutral-500">
            No past releases ranked yet.
          </p>
        ) : (
          <>
            <div className="divide-y divide-neutral-100">
              {releasedPaged.items.map((movie, index) => {
                const rank =
                  (releasedPaged.page - 1) * releasedPaged.limit + index + 1;
                const verdict = getVerdictBadge(
                  movie.targetCollection,
                  movie.achievedCollection,
                  movie.verdict
                );
                return (
                  <div
                    key={movie.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span className="w-6 shrink-0 text-center text-sm font-bold text-neutral-400">
                        #{rank}
                      </span>
                      <Link
                        href={`/movies/${movie.id}`}
                        className="h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-neutral-100"
                      >
                        {movie.posterUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={movie.posterUrl}
                            alt={movie.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-indigo-950 text-[10px] font-bold text-white">
                            {movie.title.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </Link>
                      <div className="min-w-0">
                        <Link
                          href={`/movies/${movie.id}`}
                          className="block truncate text-sm font-bold text-neutral-900 hover:text-indigo-600"
                        >
                          {movie.title}
                        </Link>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-neutral-500">
                          <span>{formatDate(movie.releaseDate)}</span>
                          {movie.language && <span>• {movie.language}</span>}
                          {verdict && (
                            <Badge
                              variant="outline"
                              className={`px-1.5 py-0 text-[10px] ${verdict.className}`}
                            >
                              {verdict.label}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm font-bold text-emerald-700">
                          {formatCrore(movie.achievedCollection)}
                        </p>
                        {movie.targetCollection != null && (
                          <p className="text-[11px] text-neutral-400">
                            Target: {formatCrore(movie.targetCollection)}
                          </p>
                        )}
                      </div>
                      {loggedIn && (
                        <QuickCollectionModal
                          movieId={movie.id}
                          movieTitle={movie.title}
                          releaseDate={movie.releaseDate}
                          targetCollection={movie.targetCollection}
                          dailyCollections={movie.dailyCollections}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <PaginationControls
              basePath="/"
              page={releasedPaged.page}
              totalPages={releasedPaged.totalPages}
              total={releasedPaged.total}
              limit={releasedPaged.limit}
              pageParamName="releasedPage"
              searchParams={preservedParams}
            />
          </>
        )}
      </section>
    </div>
  );
}
