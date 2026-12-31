import Link from "next/link";
import {
  Award,
  Clapperboard,
  Crown,
  Film,
  Sparkles,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { getAllMovies, getAllDirectorsSummary } from "@/lib/movies";
import { formatCrore, formatDate, getResolvedVerdictKey, getVerdictBadge } from "@/lib/format";
import { parseStringParam } from "@/lib/pagination";
import { FadeInSection } from "@/components/motion-primitives";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default async function RecapPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const [allMovies, directors] = await Promise.all([
    getAllMovies(),
    getAllDirectorsSummary(),
  ]);

  const yearSet = new Set<number>();
  for (const m of allMovies) {
    yearSet.add(m.releaseDate.getUTCFullYear());
  }
  const currentYear = new Date().getFullYear();
  yearSet.add(currentYear);
  const availableYears = [...yearSet].sort((a, b) => b - a);

  const requestedYear = Number(parseStringParam(resolved.year));
  const selectedYear =
    Number.isFinite(requestedYear) && yearSet.has(requestedYear)
      ? requestedYear
      : availableYears[0] ?? currentYear;

  const yearMovies = allMovies.filter(
    (m) => m.releaseDate.getUTCFullYear() === selectedYear
  );

  const totalRevenue = yearMovies.reduce(
    (sum, m) => sum + (m.achievedCollection ?? 0),
    0
  );

  const withRevenue = yearMovies
    .filter((m) => (m.achievedCollection ?? 0) > 0)
    .sort((a, b) => (b.achievedCollection ?? 0) - (a.achievedCollection ?? 0));

  const topFilm = withRevenue[0] ?? null;

  // Biggest Profit Maker above Breakeven
  const profitRanked = yearMovies
    .filter(
      (m) =>
        m.targetCollection != null &&
        m.targetCollection > 0 &&
        m.achievedCollection != null &&
        m.achievedCollection > m.targetCollection
    )
    .map((m) => ({
      movie: m,
      profit: (m.achievedCollection ?? 0) - (m.targetCollection ?? 0),
    }))
    .sort((a, b) => b.profit - a.profit);

  const biggestProfit = profitRanked[0] ?? null;

  // Verdict counts
  let hitOrBetterCount = 0;
  let blockbusterCount = 0;
  const langStats = new Map<string, { count: number; revenue: number }>();

  for (const m of yearMovies) {
    const v = getResolvedVerdictKey(
      m.targetCollection,
      m.achievedCollection,
      m.verdict
    );
    if (v === "blockbuster") blockbusterCount += 1;
    if (v === "blockbuster" || v === "super-hit" || v === "hit") {
      hitOrBetterCount += 1;
    }
    if (m.language) {
      const prev = langStats.get(m.language) ?? { count: 0, revenue: 0 };
      langStats.set(m.language, {
        count: prev.count + 1,
        revenue: prev.revenue + (m.achievedCollection ?? 0),
      });
    }
  }

  const topLanguageEntry =
    [...langStats.entries()].sort(
      (a, b) => b[1].revenue - a[1].revenue || b[1].count - a[1].count
    )[0] ?? null;

  // Best Hit-Rate Director (with at least 1 released movie)
  const bestDirector =
    [...directors]
      .filter((d) => d.hitRatePercent != null && d.totalMovies > 0)
      .sort(
        (a, b) =>
          (b.hitRatePercent ?? 0) - (a.hitRatePercent ?? 0) ||
          b.totalBoxOffice - a.totalBoxOffice
      )[0] ?? null;

  const top5 = withRevenue.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header + Year Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            <Sparkles className="h-5 w-5 text-indigo-400" />
            Box Office Wrapped
          </h1>
          <p className="mt-0.5 text-xs text-neutral-400 sm:text-sm">
            Annual family cinema recap &amp; box office winners
          </p>
        </div>

        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
          {availableYears.map((yr) => {
            const active = yr === selectedYear;
            return (
              <Link
                key={yr}
                href={`/recap?year=${yr}`}
                className={`shrink-0 rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? "border-indigo-500 bg-indigo-600 text-white shadow-xs"
                    : "border-white/10 bg-white/5 text-neutral-300 hover:bg-white/10"
                }`}
              >
                {yr}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Hero Banner */}
      <FadeInSection>
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-indigo-950 via-violet-900 to-slate-950 p-6 text-white shadow-xl sm:p-8">
        <div className="relative space-y-4">
          <Badge className="bg-white/15 text-xs text-white hover:bg-white/15">
            {selectedYear} Annual Recap
          </Badge>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <p className="text-xs text-indigo-200">Movies Tracked</p>
              <p className="mt-0.5 text-2xl font-extrabold sm:text-3xl">
                {yearMovies.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-indigo-200">Total Gross</p>
              <p className="mt-0.5 text-2xl font-extrabold text-emerald-300 sm:text-3xl">
                {formatCrore(totalRevenue)}
              </p>
            </div>
            <div>
              <p className="text-xs text-indigo-200">Hits &amp; Above</p>
              <p className="mt-0.5 text-2xl font-extrabold text-amber-300 sm:text-3xl">
                {hitOrBetterCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-indigo-200">Blockbusters</p>
              <p className="mt-0.5 text-2xl font-extrabold text-rose-300 sm:text-3xl">
                {blockbusterCount}
              </p>
            </div>
          </div>
        </div>
      </div>
      </FadeInSection>

      {/* Spotify Wrapped Gradient Story Cards */}
      <FadeInSection delay={0.08}>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {/* Story 1: Highest Grosser */}
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-amber-500 via-orange-500 to-rose-600 p-4 text-white shadow-xl sm:p-5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/85">
            <Crown className="h-3.5 w-3.5" />
            #1 Grosser
          </div>
          {topFilm ? (
            <Link href={`/movies/${topFilm.id}`} className="mt-3 block space-y-2">
              <p className="text-2xl font-black tracking-tight sm:text-3xl">
                {formatCrore(topFilm.achievedCollection)}
              </p>
              <p className="line-clamp-2 text-sm font-bold leading-snug text-white/95">
                {topFilm.title}
              </p>
            </Link>
          ) : (
            <p className="mt-4 text-xs text-white/75">No data yet</p>
          )}
        </div>

        {/* Story 2: Biggest Profit Maker */}
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-500 via-teal-500 to-cyan-600 p-4 text-white shadow-xl sm:p-5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/85">
            <TrendingUp className="h-3.5 w-3.5" />
            Top Profit
          </div>
          {biggestProfit ? (
            <Link
              href={`/movies/${biggestProfit.movie.id}`}
              className="mt-3 block space-y-2"
            >
              <p className="text-2xl font-black tracking-tight sm:text-3xl">
                +{formatCrore(biggestProfit.profit)}
              </p>
              <p className="line-clamp-2 text-sm font-bold leading-snug text-white/95">
                {biggestProfit.movie.title}
              </p>
            </Link>
          ) : (
            <p className="mt-4 text-xs text-white/75">No breakeven yet</p>
          )}
        </div>

        {/* Story 3: Best Hit-Rate Director */}
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-indigo-500 via-violet-600 to-purple-700 p-4 text-white shadow-xl sm:p-5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/85">
            <Clapperboard className="h-3.5 w-3.5" />
            Top Director
          </div>
          {bestDirector ? (
            <Link href={`/directors/${bestDirector.id}`} className="mt-3 block space-y-2">
              <p className="text-2xl font-black tracking-tight sm:text-3xl">
                {bestDirector.hitRatePercent}%
              </p>
              <p className="line-clamp-2 text-sm font-bold leading-snug text-white/95">
                {bestDirector.name}
              </p>
            </Link>
          ) : (
            <p className="mt-4 text-xs text-white/75">No data yet</p>
          )}
        </div>

        {/* Story 4: Top Language */}
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-sky-500 via-blue-600 to-indigo-700 p-4 text-white shadow-xl sm:p-5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/85">
            <Award className="h-3.5 w-3.5" />
            Top Industry
          </div>
          {topLanguageEntry ? (
            <div className="mt-3 space-y-2">
              <p className="text-2xl font-black tracking-tight sm:text-3xl">
                {topLanguageEntry[0]}
              </p>
              <p className="text-xs font-semibold text-white/90">
                {formatCrore(topLanguageEntry[1].revenue)} •{" "}
                {topLanguageEntry[1].count} films
              </p>
            </div>
          ) : (
            <p className="mt-4 text-xs text-white/75">No data yet</p>
          )}
        </div>
      </div>
      </FadeInSection>

      {/* Top 5 Ranked List */}
      <Card className="border-white/10 bg-[#121521]/90">
        <CardContent className="p-5">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-white">
            <Trophy className="h-4 w-4 text-emerald-400" />
            Top 5 Grossing Films of {selectedYear}
          </h2>
          {top5.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/15 p-6 text-center text-sm text-neutral-400">
              No collections logged for {selectedYear} yet.
            </p>
          ) : (
            <div className="divide-y divide-white/10">
              {top5.map((m, idx) => {
                const verdict = getVerdictBadge(
                  m.targetCollection,
                  m.achievedCollection,
                  m.verdict
                );
                return (
                  <Link
                    key={m.id}
                    href={`/movies/${m.id}`}
                    className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-white/4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="w-6 shrink-0 text-center text-sm font-bold text-neutral-500">
                        #{idx + 1}
                      </span>
                      <div className="h-12 w-9 shrink-0 overflow-hidden rounded bg-neutral-900">
                        {m.posterUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={m.posterUrl}
                            alt={m.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-neutral-500">
                            <Film className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-white">
                          {m.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-400">
                          <span>{formatDate(m.releaseDate)}</span>
                          {m.language && <span>• {m.language}</span>}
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
                    <span className="shrink-0 text-sm font-bold text-emerald-400">
                      {formatCrore(m.achievedCollection)}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
