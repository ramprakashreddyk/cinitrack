import Link from "next/link";
import { Calendar, Film, TrendingUp, Trophy } from "lucide-react";
import { getAllMovies, extractAvailableMonths } from "@/lib/movies";
import { isLoggedIn } from "@/lib/session";
import {
  formatMonthLabel,
  getCurrentMonthKey,
  getMonthKey,
  getMovieReleaseStatus,
  RELEASE_WINDOW_DAYS,
} from "@/lib/dates";
import { formatCrore } from "@/lib/format";
import { paginateArray, parsePageParam, parseStringParam } from "@/lib/pagination";
import {
  HomeAccordion,
  KpiScrollCard,
  type AccordionSectionItem,
} from "@/components/home-accordion";
import { MovieCard } from "@/components/movie-card";
import { MonthFilterSelect } from "@/components/month-filter-select";
import { PaginationControls } from "@/components/pagination-controls";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const SECTION_LIMIT = 6;

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedParams = await searchParams;
  const [movies, loggedIn] = await Promise.all([getAllMovies(), isLoggedIn()]);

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
  const monthlyByRevenue = [...monthlyMovies].sort(
    (a, b) => (b.achievedCollection ?? -1) - (a.achievedCollection ?? -1)
  );
  const monthlyByDate = [...monthlyMovies].sort(
    (a, b) => b.releaseDate.getTime() - a.releaseDate.getTime()
  );
  const monthlyTotalRevenue = monthlyMovies.reduce(
    (sum, m) => sum + (m.achievedCollection ?? 0),
    0
  );
  const topMonthlyMovie =
    monthlyByRevenue.find((m) => (m.achievedCollection ?? 0) > 0) ?? null;

  const nowPage = parsePageParam(resolvedParams.nowPage);
  const upcomingPage = parsePageParam(resolvedParams.upcomingPage);
  const monthPage = parsePageParam(resolvedParams.monthPage);
  const releasedPage = parsePageParam(resolvedParams.releasedPage);

  const nowShowingPaged = paginateArray(nowShowing, nowPage, SECTION_LIMIT);
  const upcomingPaged = paginateArray(upcoming, upcomingPage, SECTION_LIMIT);
  const monthlyPaged = paginateArray(monthlyByDate, monthPage, SECTION_LIMIT);
  const releasedPaged = paginateArray(alreadyReleased, releasedPage, SECTION_LIMIT);

  const preservedParams: Record<string, string | undefined> = {
    month: selectedMonth,
    nowPage: nowShowingPaged.page > 1 ? String(nowShowingPaged.page) : undefined,
    upcomingPage: upcomingPaged.page > 1 ? String(upcomingPaged.page) : undefined,
    monthPage: monthlyPaged.page > 1 ? String(monthlyPaged.page) : undefined,
    releasedPage: releasedPaged.page > 1 ? String(releasedPaged.page) : undefined,
  };

  const sections: AccordionSectionItem[] = [
    {
      id: "now-showing",
      title: "Now Showing",
      badge: `${nowShowingPaged.total} • 5-Day Window`,
      subtitle: `Active for ${RELEASE_WINDOW_DAYS} days from release before moving to Already Released`,
      accentClass: "bg-linear-to-b from-indigo-500 to-violet-600",
      defaultOpen: true,
      headerRight: (
        <Link
          href="/movies?status=now-showing"
          className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
        >
          View all →
        </Link>
      ),
      content:
        nowShowingPaged.total === 0 ? (
          <p className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 p-8 text-center text-sm text-neutral-500">
            No releases within the last {RELEASE_WINDOW_DAYS} days.
          </p>
        ) : (
          <>
            <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0 lg:grid-cols-3">
              {nowShowingPaged.items.map((movie) => (
                <div key={movie.id} className="w-[82vw] max-w-xs shrink-0 snap-start sm:w-auto sm:max-w-none">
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
        ),
    },
    {
      id: "monthly-box-office",
      title: "Monthly Box Office",
      badge: `${monthlyPaged.total} releases • ${formatCrore(monthlyTotalRevenue)}`,
      subtitle: `Highest revenue & releases for ${formatMonthLabel(selectedMonth)}`,
      accentClass: "bg-linear-to-b from-fuchsia-500 to-indigo-600",
      defaultOpen: monthlyPaged.page > 1 || Boolean(requestedMonth),
      headerRight: (
        <MonthFilterSelect
          months={monthOptions}
          selectedMonth={selectedMonth}
          basePath="/"
          paramName="month"
          resetParams={["monthPage"]}
        />
      ),
      content: (
        <div className="space-y-5">
          {topMonthlyMovie ? (
            <div className="rounded-xl border border-emerald-200 bg-linear-to-r from-emerald-50/80 via-white to-indigo-50/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                    <Trophy className="h-3.5 w-3.5" />
                    Highest Revenue in {formatMonthLabel(selectedMonth)}
                  </span>
                  <div className="flex flex-wrap items-baseline gap-2">
                    <Link
                      href={`/movies/${topMonthlyMovie.id}`}
                      className="text-lg font-bold text-neutral-900 hover:text-indigo-600"
                    >
                      {topMonthlyMovie.title}
                    </Link>
                    <span className="text-sm font-semibold text-emerald-700">
                      {formatCrore(topMonthlyMovie.achievedCollection)}
                    </span>
                  </div>
                  {topMonthlyMovie.director && (
                    <p className="text-xs text-neutral-500">
                      Directed by {topMonthlyMovie.director}
                      {topMonthlyMovie.productionHouse
                        ? ` • ${topMonthlyMovie.productionHouse}`
                        : ""}
                    </p>
                  )}
                </div>
                <Button asChild variant="outline" size="sm" className="rounded-full">
                  <Link href={`/movies/${topMonthlyMovie.id}`}>View breakdown</Link>
                </Button>
              </div>

              {monthlyByRevenue.length > 1 && (
                <div className="mt-3 flex flex-wrap gap-2 border-t border-emerald-100 pt-3">
                  {monthlyByRevenue.slice(0, 5).map((m, idx) => (
                    <Link
                      key={m.id}
                      href={`/movies/${m.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs transition-colors hover:border-indigo-300"
                    >
                      <span className="font-bold text-neutral-400">#{idx + 1}</span>
                      <span className="font-medium text-neutral-800">{m.title}</span>
                      <span className="font-semibold text-emerald-700">
                        {formatCrore(m.achievedCollection)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/60 p-4 text-sm text-neutral-500">
              No box office revenue logged for {formatMonthLabel(selectedMonth)} yet.
            </p>
          )}

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-neutral-700">
                Released in {formatMonthLabel(selectedMonth)} ({monthlyPaged.total})
              </h3>
              <Link
                href={`/movies?month=${selectedMonth}`}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
              >
                Open in All Movies →
              </Link>
            </div>
            {monthlyPaged.total === 0 ? (
              <p className="rounded-xl border border-dashed border-neutral-200 p-6 text-center text-sm text-neutral-500">
                No movies released in {formatMonthLabel(selectedMonth)}.
              </p>
            ) : (
              <>
                <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0 lg:grid-cols-3">
                  {monthlyPaged.items.map((movie) => (
                    <div key={movie.id} className="w-[82vw] max-w-xs shrink-0 snap-start sm:w-auto sm:max-w-none">
                      <MovieCard movie={movie} loggedIn={loggedIn} />
                    </div>
                  ))}
                </div>
                <PaginationControls
                  basePath="/"
                  page={monthlyPaged.page}
                  totalPages={monthlyPaged.totalPages}
                  total={monthlyPaged.total}
                  limit={monthlyPaged.limit}
                  pageParamName="monthPage"
                  searchParams={preservedParams}
                />
              </>
            )}
          </div>
        </div>
      ),
    },
    {
      id: "upcoming",
      title: "Upcoming",
      badge: `${upcomingPaged.total} scheduled`,
      subtitle: "Movies scheduled for future release dates",
      accentClass: "bg-linear-to-b from-amber-400 to-amber-600",
      defaultOpen: upcomingPaged.page > 1,
      headerRight: (
        <Link
          href="/movies?status=upcoming"
          className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
        >
          View all →
        </Link>
      ),
      content:
        upcomingPaged.total === 0 ? (
          <p className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 p-8 text-center text-sm text-neutral-500">
            No upcoming releases logged yet.
          </p>
        ) : (
          <>
            <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0 lg:grid-cols-3">
              {upcomingPaged.items.map((movie) => (
                <div key={movie.id} className="w-[82vw] max-w-xs shrink-0 snap-start sm:w-auto sm:max-w-none">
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
        ),
    },
    {
      id: "already-released",
      title: "Already Released",
      badge: `${releasedPaged.total} ranked`,
      subtitle: "Past releases (5+ days after release) ranked by box office revenue",
      accentClass: "bg-linear-to-b from-emerald-400 to-emerald-600",
      defaultOpen: releasedPaged.page > 1,
      headerRight: (
        <div className="flex items-center gap-3">
          <Link
            href={`/leaderboard?month=${selectedMonth}`}
            className="text-xs font-medium text-emerald-700 hover:text-emerald-900"
          >
            Competitive Board →
          </Link>
          <Link
            href="/movies?status=released&sort=revenue-desc"
            className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
          >
            View all →
          </Link>
        </div>
      ),
      content:
        releasedPaged.total === 0 ? (
          <p className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 p-8 text-center text-sm text-neutral-500">
            No past releases logged yet.
          </p>
        ) : (
          <>
            <div className="grid gap-4 lg:grid-cols-2">
              {releasedPaged.items.map((movie, index) => {
                const rank = (releasedPaged.page - 1) * releasedPaged.limit + index + 1;
                return (
                  <div key={movie.id} className="flex items-stretch gap-3">
                    <span className="flex w-8 shrink-0 items-start justify-center pt-1 text-lg font-bold text-neutral-300">
                      {rank}
                    </span>
                    <div className="flex-1">
                      <MovieCard movie={movie} loggedIn={loggedIn} />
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
        ),
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold sm:text-2xl">Box Office Tracker</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Now Showing movies stay active for {RELEASE_WINDOW_DAYS} days from release,
            then move to Already Released.
          </p>
        </div>
        {loggedIn && (
          <Button
            asChild
            className="shrink-0 rounded-full bg-linear-to-r from-indigo-600 to-violet-600 shadow-sm shadow-indigo-900/20 hover:from-indigo-500 hover:to-violet-500"
          >
            <Link href="/movies/add">+ Add movie</Link>
          </Button>
        )}
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3">
        <KpiScrollCard sectionId="already-released">
          <Card className="h-full transition-colors hover:border-indigo-300">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Film className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-neutral-500">Total Movies</p>
                <p className="text-lg font-bold text-neutral-900">{movies.length}</p>
              </div>
            </CardContent>
          </Card>
        </KpiScrollCard>
        <KpiScrollCard sectionId="now-showing">
          <Card className="h-full transition-colors hover:border-violet-300">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-neutral-500">Now Showing (5d)</p>
                <p className="text-lg font-bold text-neutral-900">{nowShowing.length}</p>
              </div>
            </CardContent>
          </Card>
        </KpiScrollCard>
        <KpiScrollCard sectionId="upcoming">
          <Card className="h-full transition-colors hover:border-amber-300">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-neutral-500">Upcoming</p>
                <p className="text-lg font-bold text-neutral-900">{upcoming.length}</p>
              </div>
            </CardContent>
          </Card>
        </KpiScrollCard>
        <KpiScrollCard sectionId="monthly-box-office">
          <Card className="h-full transition-colors hover:border-emerald-300">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Trophy className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs text-neutral-500">
                  {formatMonthLabel(selectedMonth)} Revenue
                </p>
                <p className="text-lg font-bold text-emerald-700">
                  {formatCrore(monthlyTotalRevenue)}
                </p>
              </div>
            </CardContent>
          </Card>
        </KpiScrollCard>
      </div>

      {/* Accordion Sections */}
      <HomeAccordion sections={sections} />
    </div>
  );
}
