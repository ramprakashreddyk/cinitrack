import Link from "next/link";
import { Award, Crown, Medal, Trophy } from "lucide-react";
import { extractAvailableMonths, getAllMovies, type Movie } from "@/lib/movies";
import { isLoggedIn } from "@/lib/session";
import {
  formatMonthLabel,
  getMonthKey,
  getMovieReleaseStatus,
  RELEASE_WINDOW_DAYS,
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
import { FadeInSection, LivePulseDot } from "@/components/motion-primitives";
import { PaginationControls } from "@/components/pagination-controls";
import { QuickCollectionModal } from "@/components/quick-collection-modal";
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

  const [allMovies, loggedIn] = await Promise.all([getAllMovies(), isLoggedIn()]);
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
        <p className="rounded-2xl border border-dashed border-white/15 bg-white/4 p-10 text-center text-sm text-neutral-400">
          No movies with logged revenue match these filters yet.
        </p>
      ) : (
        <>
          {/* Sports / Esports 3-Column Podium Stage: #2 left, #1 center elevated, #3 right */}
          <FadeInSection>
          <div className="grid grid-cols-3 items-end gap-2 pt-2 sm:gap-4">
            {[podium[1], podium[0], podium[2]]
              .filter((e): e is (typeof podium)[number] => Boolean(e))
              .map((entry) => {
                const rank =
                  entry === podium[0] ? 1 : entry === podium[1] ? 2 : 3;
                const isFirst = rank === 1;
                const borderStyle = isFirst
                  ? "border-amber-400/60 bg-linear-to-b from-amber-500/20 via-white/5 to-white/4 shadow-[0_0_24px_-6px_rgba(245,196,81,0.35)] pb-3 sm:pb-5"
                  : rank === 2
                    ? "border-slate-300/30 bg-white/4"
                    : "border-orange-400/30 bg-white/4";

                return (
                  <Link
                    key={entry.movie.id}
                    href={`/movies/${entry.movie.id}`}
                    className={`group flex flex-col items-center rounded-2xl border p-2.5 text-center backdrop-blur-xl transition-transform hover:-translate-y-1 sm:p-4 ${borderStyle}`}
                  >
                    <div className="mb-1.5 flex items-center gap-1 text-xs font-extrabold text-white sm:text-sm">
                      {isFirst && (
                        <LivePulseDot
                          colorClass="bg-amber-400"
                          ringClass="bg-amber-400/60"
                        />
                      )}
                      <PodiumIcon rank={rank} />
                      <span>#{rank}</span>
                    </div>
                    <div
                      className={`w-full overflow-hidden rounded-xl border border-white/15 bg-neutral-900 ${
                        isFirst ? "aspect-2/3 max-w-28" : "aspect-2/3 max-w-24"
                      }`}
                    >
                      {entry.movie.posterUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={entry.movie.posterUrl}
                          alt={entry.movie.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-indigo-950 text-xs font-bold text-white">
                          {entry.movie.title.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <p className="mt-2 line-clamp-1 w-full text-xs font-bold text-white group-hover:text-cyan-300 sm:text-sm">
                      {entry.movie.title}
                    </p>
                    <p className="text-xs font-extrabold text-emerald-400 sm:text-base">
                      {formatMetricValue(entry, metric)}
                    </p>
                  </Link>
                );
              })}
          </div>
          </FadeInSection>

          {/* Full Competitive Rankings */}
          <FadeInSection delay={0.08}>
          <Card className="border-white/10 bg-[#121521]/90">
            <CardContent className="divide-y divide-white/10 p-0">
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
                    className="flex flex-col gap-3 p-4 transition-colors hover:bg-white/4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                          rank === 1
                            ? "bg-amber-500/20 text-amber-300"
                            : rank === 2
                              ? "bg-slate-500/25 text-slate-200"
                              : rank === 3
                                ? "bg-orange-500/20 text-orange-300"
                                : "bg-white/10 text-neutral-400"
                        }`}
                      >
                        {rank}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/movies/${entry.movie.id}`}
                            className="truncate text-base font-semibold text-white hover:text-indigo-300"
                          >
                            {entry.movie.title}
                          </Link>
                          {entry.status === "now-showing" && entry.dayNumber != null && (
                            <Badge
                              variant="outline"
                              className="border-indigo-400/40 bg-indigo-500/20 text-[11px] text-indigo-300"
                            >
                              Day {entry.dayNumber}/{RELEASE_WINDOW_DAYS}
                            </Badge>
                          )}
                        </div>
                        <p className="truncate text-xs text-neutral-400">
                          {formatDate(entry.movie.releaseDate)}
                          {entry.movie.director ? ` • Dir. ${entry.movie.director}` : ""}
                          {entry.movie.productionHouse
                            ? ` • ${entry.movie.productionHouse}`
                            : ""}
                        </p>
                        <div className="h-1.5 w-full max-w-md overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-linear-to-r from-indigo-500 to-emerald-400"
                            style={{ width: `${relativeWidth}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-3 pl-11 sm:flex-col sm:items-end sm:gap-1 sm:pl-0">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-emerald-400">
                          {formatMetricValue(entry, metric)}
                        </span>
                        {loggedIn && (
                          <QuickCollectionModal
                            movieId={entry.movie.id}
                            movieTitle={entry.movie.title}
                            releaseDate={entry.movie.releaseDate}
                            targetCollection={entry.movie.targetCollection}
                            dailyCollections={entry.movie.dailyCollections}
                          />
                        )}
                      </div>
                      <span className="text-xs text-neutral-500">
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
          </FadeInSection>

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
