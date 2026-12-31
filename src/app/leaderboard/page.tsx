import Link from "next/link";
import { Award, Crown, Medal, Trophy } from "lucide-react";
import { extractAvailableMonths, getAllMovies, type Movie } from "@/lib/movies";
import {
  formatMonthLabel,
  getMonthKey,
  getMovieReleaseStatus,
} from "@/lib/dates";
import {
  formatCrore,
  formatDate,
  getVerdictBadge,
  moviesToCsvRows,
} from "@/lib/format";
import { paginateArray, parsePageParam, parseStringParam } from "@/lib/pagination";
import { ExportCsvButton } from "@/components/export-csv-button";
import { LeaderboardFilters } from "@/components/leaderboard-filters";
import { PaginationControls } from "@/components/pagination-controls";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

type MetricKey = "revenue" | "target-pct" | "peak-day" | "daily-avg";
const VALID_METRICS = new Set<MetricKey>([
  "revenue",
  "target-pct",
  "peak-day",
  "daily-avg",
]);
const VALID_STATUSES = new Set(["all", "now-showing", "released"]);
const PAGE_LIMIT = 15;

interface RankedMovie {
  movie: Movie;
  score: number;
  peakDay: number;
  dailyAvg: number;
  targetPct: number | null;
  status: "now-showing" | "upcoming" | "released";
  dayNumber: number | null;
}

function computeScore(movie: Movie, metric: MetricKey): RankedMovie {
  const { status, dayNumber } = getMovieReleaseStatus(movie.releaseDate);
  const achieved = movie.achievedCollection ?? 0;
  const days = movie.dailyCollections.length;
  const peakDay =
    days > 0
      ? Math.max(...movie.dailyCollections.map((d) => d.amount))
      : 0;
  const dailyAvg = days > 0 ? achieved / days : 0;
  const targetPct =
    movie.targetCollection && movie.targetCollection > 0 && movie.achievedCollection != null
      ? Math.round((movie.achievedCollection / movie.targetCollection) * 100)
      : null;

  let score = achieved;
  if (metric === "target-pct") {
    score = targetPct ?? -1;
  } else if (metric === "peak-day") {
    score = peakDay;
  } else if (metric === "daily-avg") {
    score = dailyAvg;
  }

  return {
    movie,
    score,
    peakDay,
    dailyAvg,
    targetPct,
    status,
    dayNumber,
  };
}

function formatMetricValue(item: RankedMovie, metric: MetricKey): string {
  switch (metric) {
    case "target-pct":
      return item.targetPct != null ? `${item.targetPct}%` : "—";
    case "peak-day":
      return item.peakDay > 0 ? formatCrore(item.peakDay) : "—";
    case "daily-avg":
      return item.dailyAvg > 0 ? `${formatCrore(item.dailyAvg)}/d` : "—";
    case "revenue":
    default:
      return formatCrore(item.movie.achievedCollection);
  }
}

function PodiumIcon({ rank }: { rank: number }) {
  if (rank === 1) return <Crown className="h-5 w-5 text-amber-500" />;
  if (rank === 2) return <Medal className="h-5 w-5 text-slate-400" />;
  return <Award className="h-5 w-5 text-amber-700" />;
}

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const rawMetric = parseStringParam(resolved.metric) as MetricKey;
  const metric: MetricKey = VALID_METRICS.has(rawMetric) ? rawMetric : "revenue";
  const month = parseStringParam(resolved.month) || "all";
  const rawStatus = parseStringParam(resolved.status) || "all";
  const status = VALID_STATUSES.has(rawStatus) ? rawStatus : "all";
  const page = parsePageParam(resolved.page);

  const allMovies = await getAllMovies();
  const availableMonths = extractAvailableMonths(allMovies);
  const monthOptions = availableMonths.map((value) => ({
    value,
    label: formatMonthLabel(value),
  }));

  const now = new Date();
  const contenders = allMovies
    .filter((movie) => {
      if (month !== "all" && getMonthKey(movie.releaseDate) !== month) {
        return false;
      }
      const releaseStatus = getMovieReleaseStatus(movie.releaseDate, now).status;
      if (releaseStatus === "upcoming") return false;
      if (status !== "all" && releaseStatus !== status) return false;
      return true;
    })
    .map((movie) => computeScore(movie, metric))
    .filter((entry) =>
      metric === "target-pct" ? entry.targetPct != null : entry.score > 0
    )
    .sort((a, b) => b.score - a.score);

  const topScore = contenders[0]?.score ?? 0;
  const podium = contenders.slice(0, 3);
  const paged = paginateArray(contenders, page, PAGE_LIMIT);

  const preservedParams: Record<string, string | undefined> = {
    metric: metric !== "revenue" ? metric : undefined,
    month: month !== "all" ? month : undefined,
    status: status !== "all" ? status : undefined,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
            <Trophy className="h-6 w-6 text-amber-500" />
            Competitive Revenue Board
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Head-to-head box office rankings across total revenue, target achievement,
            peak day, and daily average.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExportCsvButton
            rows={moviesToCsvRows(contenders.map((c) => c.movie))}
            filename="leaderboard.csv"
          />
          <Badge variant="secondary" className="text-xs">
            {contenders.length} {contenders.length === 1 ? "contender" : "contenders"}
          </Badge>
        </div>
      </div>

      <LeaderboardFilters
        metric={metric}
        month={month}
        status={status}
        monthOptions={monthOptions}
      />

      {contenders.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-300 bg-white/50 p-10 text-center text-sm text-neutral-500">
          No movies with logged revenue match these filters yet.
        </p>
      ) : (
        <>
          {/* Top 3 Podium */}
          <div className="grid gap-4 md:grid-cols-3">
            {podium.map((entry, idx) => {
              const rank = idx + 1;
              const verdict = getVerdictBadge(
                entry.movie.targetCollection,
                entry.movie.achievedCollection
              );
              const borderStyle =
                rank === 1
                  ? "border-amber-300 bg-linear-to-b from-amber-50/80 to-white"
                  : rank === 2
                    ? "border-slate-300 bg-linear-to-b from-slate-50/80 to-white"
                    : "border-orange-200 bg-linear-to-b from-orange-50/60 to-white";

              return (
                <Card key={entry.movie.id} className={`overflow-hidden ${borderStyle}`}>
                  <CardContent className="space-y-3 p-5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-neutral-700">
                        <PodiumIcon rank={rank} />
                        Rank #{rank}
                      </span>
                      {verdict && (
                        <Badge variant="outline" className={`text-[11px] ${verdict.className}`}>
                          {verdict.label}
                        </Badge>
                      )}
                    </div>
                    <div>
                      <Link
                        href={`/movies/${entry.movie.id}`}
                        className="block truncate text-lg font-bold text-neutral-900 hover:text-indigo-600"
                      >
                        {entry.movie.title}
                      </Link>
                      <p className="text-xs text-neutral-500">
                        {formatDate(entry.movie.releaseDate)}
                        {entry.movie.productionHouse
                          ? ` • ${entry.movie.productionHouse}`
                          : ""}
                      </p>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-neutral-200/70 pt-3">
                      <span className="text-xl font-extrabold text-emerald-700">
                        {formatMetricValue(entry, metric)}
                      </span>
                      <span className="text-xs text-neutral-500">
                        {entry.movie.dailyCollections.length}d logged
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Full Competitive Rankings */}
          <Card>
            <CardContent className="divide-y divide-neutral-100 p-0">
              {paged.items.map((entry, idx) => {
                const rank = (paged.page - 1) * paged.limit + idx + 1;
                const relativeWidth =
                  topScore > 0
                    ? Math.max(4, Math.round((entry.score / topScore) * 100))
                    : 0;
                const gap = topScore - entry.score;

                return (
                  <div
                    key={entry.movie.id}
                    className="flex flex-col gap-3 p-4 transition-colors hover:bg-neutral-50/80 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                          rank === 1
                            ? "bg-amber-100 text-amber-800"
                            : rank === 2
                              ? "bg-slate-200 text-slate-700"
                              : rank === 3
                                ? "bg-orange-100 text-orange-800"
                                : "bg-neutral-100 text-neutral-500"
                        }`}
                      >
                        {rank}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/movies/${entry.movie.id}`}
                            className="truncate text-base font-semibold text-neutral-900 hover:text-indigo-600"
                          >
                            {entry.movie.title}
                          </Link>
                          {entry.status === "now-showing" && entry.dayNumber != null && (
                            <Badge
                              variant="outline"
                              className="border-indigo-200 bg-indigo-50 text-[11px] text-indigo-700"
                            >
                              Day {entry.dayNumber} of 5
                            </Badge>
                          )}
                        </div>
                        <p className="truncate text-xs text-neutral-500">
                          {formatDate(entry.movie.releaseDate)}
                          {entry.movie.director ? ` • Dir. ${entry.movie.director}` : ""}
                          {entry.movie.productionHouse
                            ? ` • ${entry.movie.productionHouse}`
                            : ""}
                        </p>
                        <div className="h-1.5 w-full max-w-md overflow-hidden rounded-full bg-neutral-100">
                          <div
                            className="h-full rounded-full bg-linear-to-r from-indigo-500 to-emerald-500"
                            style={{ width: `${relativeWidth}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-4 pl-11 sm:flex-col sm:items-end sm:gap-0.5 sm:pl-0">
                      <span className="text-base font-bold text-emerald-700">
                        {formatMetricValue(entry, metric)}
                      </span>
                      <span className="text-xs text-neutral-400">
                        {rank === 1
                          ? "Leader"
                          : metric === "target-pct"
                            ? `-${gap}% vs #1`
                            : `-${formatCrore(gap)} vs #1`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <div className="px-1">
            <PaginationControls
              basePath="/leaderboard"
              page={paged.page}
              totalPages={paged.totalPages}
              total={paged.total}
              limit={paged.limit}
              searchParams={preservedParams}
            />
          </div>
        </>
      )}
    </div>
  );
}
