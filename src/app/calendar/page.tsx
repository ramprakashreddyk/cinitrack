import Link from "next/link";
import { CalendarDays, Flame, Sparkles } from "lucide-react";
import { extractAvailableMonths, getAllMovies, type Movie } from "@/lib/movies";
import { isLoggedIn } from "@/lib/session";
import {
  formatMonthLabel,
  getCurrentMonthKey,
  getFestivalWindow,
  getMonthKey,
} from "@/lib/dates";
import { parseStringParam } from "@/lib/pagination";
import { MonthFilterSelect } from "@/components/month-filter-select";
import { FadeInSection } from "@/components/motion-primitives";
import { TrailerModal } from "@/components/trailer-modal";
import { Badge } from "@/components/ui/badge";

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const [movies] = await Promise.all([getAllMovies(), isLoggedIn()]);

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
          <h1 className="flex items-center gap-2 text-xl font-bold text-white sm:text-2xl">
            <CalendarDays className="h-6 w-6 text-indigo-400" />
            Release &amp; Clash Calendar
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Track release dates in{" "}
            <span className="font-medium text-white">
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
        <div className="rounded-2xl border border-dashed border-white/15 bg-white/4 p-10 text-center text-sm text-neutral-400">
          No movies scheduled for {formatMonthLabel(selectedMonth)}.{" "}
          <Link href="/movies" className="text-indigo-400 hover:underline">
            Browse all movies
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {dateGroups.map(([dateKey, group]) => {
            const isClash = group.movies.length > 1;
            const festival = getFestivalWindow(group.date);
            const dayNum = group.date.toLocaleDateString("en-IN", {
              day: "2-digit",
              timeZone: "UTC",
            });
            const monthShort = group.date
              .toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" })
              .toUpperCase();
            const weekdayShort = group.date
              .toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" })
              .toUpperCase();

            return (
              <FadeInSection key={dateKey}>
              <section
                className={`relative flex overflow-hidden rounded-2xl border backdrop-blur-xl ${
                  isClash
                    ? "border-rose-400/35 bg-rose-950/15"
                    : "border-white/15 bg-white/4"
                }`}
              >
                {/* Left Ticket-Stub Date Stamp */}
                <div className="relative flex w-20 shrink-0 flex-col items-center justify-center border-r border-dashed border-white/20 px-2 py-4 text-center sm:w-24">
                  <span className="text-[10px] font-bold tracking-widest text-cyan-300">
                    {weekdayShort}
                  </span>
                  <span className="text-2xl font-black leading-none text-white sm:text-3xl">
                    {dayNum}
                  </span>
                  <span className="mt-0.5 text-[11px] font-bold tracking-wider text-neutral-400">
                    {monthShort}
                  </span>
                  {/* Ticket Notches */}
                  <span className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-[#0b0d14]" />
                  <span className="absolute -bottom-2 -right-2 h-4 w-4 rounded-full bg-[#0b0d14]" />
                </div>

                {/* Right Ticket Body */}
                <div className="min-w-0 flex-1 space-y-3 p-3.5 sm:p-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {festival && (
                      <Badge
                        variant="outline"
                        className="border-amber-400/40 bg-amber-500/15 text-[10px] text-amber-300"
                      >
                        <Sparkles className="mr-1 h-3 w-3" />
                        {festival.label}
                      </Badge>
                    )}
                    {isClash && (
                      <Badge
                        variant="outline"
                        className="border-rose-400/40 bg-rose-500/20 text-[10px] text-rose-300"
                      >
                        <Flame className="mr-1 h-3 w-3" />
                        Clash ({group.movies.length})
                      </Badge>
                    )}
                  </div>

                  <div className="divide-y divide-white/10">
                    {group.movies.map((movie) => (
                      <div
                        key={movie.id}
                        className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
                      >
                        <Link
                          href={`/movies/${movie.id}`}
                          className="flex min-w-0 flex-1 items-center gap-3"
                        >
                          <div className="h-14 w-10 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-neutral-900">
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
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-white hover:text-cyan-300">
                              {movie.title}
                            </p>
                            <p className="truncate text-xs text-neutral-400">
                              {[movie.language, movie.director]
                                .filter(Boolean)
                                .join(" • ") || "Details →"}
                            </p>
                          </div>
                        </Link>
                        {movie.trailerKey && (
                          <TrailerModal
                            trailerKey={movie.trailerKey}
                            movieTitle={movie.title}
                            variant="icon"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </section>
              </FadeInSection>
            );
          })}
        </div>
      )}
    </div>
  );
}
