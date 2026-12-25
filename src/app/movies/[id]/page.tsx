import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Pencil } from "lucide-react";
import { getMovieById } from "@/lib/movies";
import { isLoggedIn } from "@/lib/session";
import { getMovieReleaseStatus } from "@/lib/dates";
import { formatCrore, formatDate, getVerdictBadge } from "@/lib/format";
import { paginateArray, parsePageParam } from "@/lib/pagination";
import { CollectionBar } from "@/components/collection-bar";
import { PaginationControls } from "@/components/pagination-controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const DAILY_LIMIT = 10;

export default async function MovieDetailPage({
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

  const movie = await getMovieById(id);
  if (!movie) {
    notFound();
  }

  const { status, dayNumber } = getMovieReleaseStatus(movie.releaseDate);
  const verdict = getVerdictBadge(
    movie.targetCollection,
    movie.achievedCollection,
    movie.verdict
  );

  const entries = movie.dailyCollections;
  const chronological = [...entries].sort(
    (a, b) => a.date.getTime() - b.date.getTime()
  );
  const totalDays = entries.length;
  const day1Amount = chronological[0]?.amount ?? null;
  const weekendAmount =
    chronological.length > 0
      ? chronological.slice(0, 3).reduce((sum, e) => sum + e.amount, 0)
      : null;
  const week1Amount =
    chronological.length > 0
      ? chronological.slice(0, 7).reduce((sum, e) => sum + e.amount, 0)
      : null;

  const holdDropById = new Map<string, number>();
  for (let i = 1; i < chronological.length; i += 1) {
    const prev = chronological[i - 1].amount;
    const cur = chronological[i].amount;
    if (prev > 0) {
      holdDropById.set(
        chronological[i].id,
        Math.round(((cur - prev) / prev) * 100)
      );
    }
  }

  const peakEntry =
    totalDays > 0
      ? entries.reduce((best, cur) => (cur.amount > best.amount ? cur : best), entries[0])
      : null;
  const maxDailyAmount = peakEntry?.amount ?? 0;
  const avgDaily =
    totalDays > 0 && movie.achievedCollection != null
      ? movie.achievedCollection / totalDays
      : null;

  const page = parsePageParam(resolvedSearch.page);
  const pagedEntries = paginateArray(entries, page, DAILY_LIMIT);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2 rounded-full">
          <Link href="/movies">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            All Movies
          </Link>
        </Button>
        {loggedIn && (
          <Button
            asChild
            size="sm"
            className="rounded-full bg-linear-to-r from-indigo-600 to-violet-600 shadow-sm hover:from-indigo-500 hover:to-violet-500"
          >
            <Link href={`/movies/edit/${movie.id}`}>
              <Pencil className="mr-1.5 h-3.5 w-3.5" />
              Edit Movie &amp; Collections
            </Link>
          </Button>
        )}
      </div>

      <Card className="overflow-hidden">
        <div className="h-1.5 w-full bg-linear-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />
        <CardContent className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-neutral-900 sm:text-3xl">
                {movie.title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-neutral-500">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  {formatDate(movie.releaseDate)}
                </span>
                {status === "now-showing" && dayNumber != null && (
                  <Badge
                    variant="outline"
                    className="border-indigo-200 bg-indigo-50 text-indigo-700"
                  >
                    Now Showing • Day {dayNumber} of 5
                  </Badge>
                )}
                {status === "upcoming" && (
                  <Badge
                    variant="outline"
                    className="border-amber-200 bg-amber-50 text-amber-700"
                  >
                    Upcoming
                  </Badge>
                )}
                {status === "released" && (
                  <Badge variant="secondary">Released</Badge>
                )}
                {verdict && (
                  <Badge variant="outline" className={verdict.className}>
                    {verdict.label}
                  </Badge>
                )}
                {movie.language && (
                  <Badge variant="outline" className="text-neutral-600">
                    {movie.language}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-4 rounded-xl border border-neutral-100 bg-neutral-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs text-neutral-400">Director</p>
              {movie.director && movie.directorId ? (
                <Link
                  href={`/directors/${movie.directorId}`}
                  className="text-sm font-medium text-indigo-700 hover:underline"
                >
                  {movie.director} →
                </Link>
              ) : (
                <p className="text-sm font-medium text-neutral-800">
                  {movie.director || "—"}
                </p>
              )}
            </div>
            <div>
              <p className="text-xs text-neutral-400">Actor</p>
              {movie.actor && movie.actorId ? (
                <Link
                  href={`/people/${movie.actorId}`}
                  className="text-sm font-medium text-indigo-700 hover:underline"
                >
                  {movie.actor} →
                </Link>
              ) : (
                <p className="text-sm font-medium text-neutral-800">
                  {movie.actor || "—"}
                </p>
              )}
            </div>
            <div>
              <p className="text-xs text-neutral-400">Actress</p>
              {movie.actress && movie.actressId ? (
                <Link
                  href={`/people/${movie.actressId}`}
                  className="text-sm font-medium text-indigo-700 hover:underline"
                >
                  {movie.actress} →
                </Link>
              ) : (
                <p className="text-sm font-medium text-neutral-800">
                  {movie.actress || "—"}
                </p>
              )}
            </div>
            <div>
              <p className="text-xs text-neutral-400">Production House</p>
              {movie.productionHouse && movie.productionHouseId ? (
                <Link
                  href={`/studios/${movie.productionHouseId}`}
                  className="text-sm font-medium text-indigo-700 hover:underline"
                >
                  {movie.productionHouse} →
                </Link>
              ) : (
                <p className="text-sm font-medium text-neutral-800">
                  {movie.productionHouse || "—"}
                </p>
              )}
            </div>
          </div>

          <CollectionBar
            target={movie.targetCollection}
            achieved={movie.achievedCollection}
          />

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-xl border border-neutral-200/80 p-3.5">
              <p className="text-xs text-neutral-500">Opening (Day 1)</p>
              <p className="mt-0.5 text-base font-bold text-neutral-900">
                {formatCrore(day1Amount)}
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200/80 p-3.5">
              <p className="text-xs text-neutral-500">First 3 Days</p>
              <p className="mt-0.5 text-base font-bold text-neutral-900">
                {formatCrore(weekendAmount)}
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200/80 p-3.5">
              <p className="text-xs text-neutral-500">Week 1 (7d)</p>
              <p className="mt-0.5 text-base font-bold text-neutral-900">
                {formatCrore(week1Amount)}
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200/80 p-3.5">
              <p className="text-xs text-neutral-500">Days Logged</p>
              <p className="mt-0.5 text-base font-bold text-neutral-900">{totalDays}</p>
            </div>
            <div className="rounded-xl border border-neutral-200/80 p-3.5">
              <p className="text-xs text-neutral-500">Daily Average</p>
              <p className="mt-0.5 text-base font-bold text-neutral-900">
                {formatCrore(avgDaily)}
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200/80 p-3.5">
              <p className="text-xs text-neutral-500">Peak Single Day</p>
              <p className="mt-0.5 text-base font-bold text-emerald-700">
                {peakEntry ? formatCrore(peakEntry.amount) : "—"}
              </p>
              {peakEntry && (
                <p className="text-[11px] text-neutral-400">
                  {formatDate(peakEntry.date)}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-neutral-900">
              Daily Collection History ({totalDays})
            </h2>
            {movie.achievedCollection != null && (
              <span className="text-sm font-semibold text-emerald-700">
                Total: {formatCrore(movie.achievedCollection)}
              </span>
            )}
          </div>

          {pagedEntries.total === 0 ? (
            <p className="rounded-xl border border-dashed border-neutral-200 p-6 text-center text-sm text-neutral-500">
              No daily collections logged for this movie yet.
            </p>
          ) : (
            <>
              <div className="space-y-3">
                {pagedEntries.items.map((entry) => {
                  const barWidth =
                    maxDailyAmount > 0
                      ? Math.max(4, Math.round((entry.amount / maxDailyAmount) * 100))
                      : 0;
                  const delta = holdDropById.get(entry.id);
                  return (
                    <div key={entry.id} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-neutral-700">
                          {formatDate(entry.date)}
                        </span>
                        <div className="flex items-center gap-2">
                          {delta !== undefined && (
                            <span
                              className={`text-xs font-medium ${
                                delta >= 0 ? "text-emerald-600" : "text-rose-600"
                              }`}
                            >
                              {delta >= 0 ? `+${delta}%` : `${delta}%`}
                            </span>
                          )}
                          <span className="font-semibold text-emerald-700">
                            {formatCrore(entry.amount)}
                          </span>
                        </div>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                        <div
                          className="h-full rounded-full bg-linear-to-r from-indigo-500 to-emerald-500"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <PaginationControls
                basePath={`/movies/${movie.id}`}
                page={pagedEntries.page}
                totalPages={pagedEntries.totalPages}
                total={pagedEntries.total}
                limit={pagedEntries.limit}
              />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
