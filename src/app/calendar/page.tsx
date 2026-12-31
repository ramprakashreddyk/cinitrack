import Link from "next/link";
import { CalendarDays, Flame } from "lucide-react";
import { extractAvailableMonths, getAllMovies, type Movie } from "@/lib/movies";
import { isLoggedIn } from "@/lib/session";
import { formatMonthLabel, getCurrentMonthKey, getMonthKey } from "@/lib/dates";
import { formatDate } from "@/lib/format";
import { parseStringParam } from "@/lib/pagination";
import { MonthFilterSelect } from "@/components/month-filter-select";
import { MovieCard } from "@/components/movie-card";
import { Badge } from "@/components/ui/badge";

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const [movies, loggedIn] = await Promise.all([getAllMovies(), isLoggedIn()]);

  const now = new Date();
  const availableMonths = extractAvailableMonths(movies);
  const currentMonth = getCurrentMonthKey(now);
  if (!availableMonths.includes(currentMonth)) {
    availableMonths.unshift(currentMonth);
  }
  const monthOptions = availableMonths.map((value) => ({
    value,
    label: formatMonthLabel(value),
  }));

  const requestedMonth = parseStringParam(resolved.month);
  const selectedMonth =
    requestedMonth && availableMonths.includes(requestedMonth)
      ? requestedMonth
      : availableMonths[0] ?? currentMonth;

  const monthlyMovies = movies
    .filter((m) => getMonthKey(m.releaseDate) === selectedMonth)
    .sort((a, b) => a.releaseDate.getTime() - b.releaseDate.getTime());

  const byDate = new Map<string, { date: Date; movies: Movie[] }>();
  for (const movie of monthlyMovies) {
    const key = movie.releaseDate.toISOString().slice(0, 10);
    const existing = byDate.get(key);
    if (existing) {
      existing.movies.push(movie);
    } else {
      byDate.set(key, { date: movie.releaseDate, movies: [movie] });
    }
  }

  const dateGroups = [...byDate.entries()];
  const clashCount = dateGroups.filter(([, g]) => g.movies.length > 1).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
            <CalendarDays className="h-6 w-6 text-indigo-600" />
            Release &amp; Clash Calendar
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Track release dates in{" "}
            <span className="font-medium text-neutral-800">
              {formatMonthLabel(selectedMonth)}
            </span>{" "}
            and spot same-day box office clashes.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          {clashCount > 0 && (
            <Badge className="rounded-full bg-rose-600 px-3 py-1 text-xs text-white hover:bg-rose-600">
              <Flame className="mr-1 h-3.5 w-3.5" />
              {clashCount} {clashCount === 1 ? "Clash Date" : "Clash Dates"}
            </Badge>
          )}
          <div className="w-full sm:w-auto">
            <MonthFilterSelect
              months={monthOptions}
              selectedMonth={selectedMonth}
              basePath="/calendar"
              paramName="month"
              resetParams={[]}
            />
          </div>
        </div>
      </div>

      {dateGroups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white/50 p-10 text-center text-sm text-neutral-500">
          No movies scheduled for {formatMonthLabel(selectedMonth)}.{" "}
          <Link href="/movies" className="text-indigo-600 hover:underline">
            Browse all movies
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {dateGroups.map(([dateKey, group]) => {
            const isClash = group.movies.length > 1;
            return (
              <section
                key={dateKey}
                className={`rounded-2xl border p-5 shadow-sm ${
                  isClash
                    ? "border-rose-200 bg-rose-50/35"
                    : "border-neutral-200/80 bg-white/80"
                }`}
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-base font-bold text-neutral-900 sm:text-lg">
                      {formatDate(group.date)}
                    </h2>
                    <Badge variant="secondary" className="text-xs">
                      {group.movies.length}{" "}
                      {group.movies.length === 1 ? "release" : "releases"}
                    </Badge>
                  </div>
                  {isClash && (
                    <Badge
                      variant="outline"
                      className="border-rose-300 bg-rose-100 text-xs text-rose-800"
                    >
                      <Flame className="mr-1 h-3 w-3" />
                      Box Office Clash
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                  {group.movies.map((movie) => (
                    <MovieCard key={movie.id} movie={movie} loggedIn={loggedIn} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
