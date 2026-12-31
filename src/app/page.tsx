import { Suspense } from "react";
import Link from "next/link";
import {
  Calendar,
  Clapperboard,
  Crown,
  Film,
  TrendingUp,
  Trophy,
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
import { parseStringParam } from "@/lib/pagination";
import { HomeOttHub, type OttMovieTile } from "@/components/home-ott-hub";
import {
  HomeSpotlightCarousel,
  type SpotlightMovieItem,
} from "@/components/home-spotlight-carousel";
import {
  AnimatedCounter,
  FadeInSection,
  StaggerItem,
  StaggerList,
} from "@/components/motion-primitives";
import { PosterRailCard } from "@/components/poster-rail-card";
import { SyncMoviesButton } from "@/components/sync-movies-button";
import { WeeklyImportModal } from "@/components/weekly-import-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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
  const withRevenue: typeof movies = [];

  for (const movie of movies) {
    const { status } = getMovieReleaseStatus(movie.releaseDate, now);
    if (status === "now-showing") {
      nowShowing.push(movie);
    } else if (status === "upcoming") {
      upcoming.push(movie);
    }
    if ((movie.achievedCollection ?? 0) > 0) {
      withRevenue.push(movie);
    }
  }

  nowShowing.sort((a, b) => a.releaseDate.getTime() - b.releaseDate.getTime());
  upcoming.sort((a, b) => a.releaseDate.getTime() - b.releaseDate.getTime());
  withRevenue.sort(
    (a, b) => (b.achievedCollection ?? 0) - (a.achievedCollection ?? 0)
  );

  // Build up to 5 Spotlight movies for morphing hero
  const spotlightPool = [
    ...nowShowing,
    ...upcoming,
    ...withRevenue,
  ]
    .filter((m, idx, arr) => arr.findIndex((x) => x.id === m.id) === idx)
    .slice(0, 5);

  const spotlightItems: SpotlightMovieItem[] = spotlightPool.map((m) => ({
    id: m.id,
    title: m.title,
    releaseDate: m.releaseDate.toISOString(),
    language: m.language,
    certification: m.certification,
    tmdbRating: m.tmdbRating,
    tagline: m.tagline,
    overview: m.overview,
    runtime: m.runtime,
    director: m.director,
    posterUrl: m.posterUrl,
    backdropUrl: m.backdropUrl,
    trailerKey: m.trailerKey,
    targetCollection: m.targetCollection,
    achievedCollection: m.achievedCollection,
    dailyCollections: m.dailyCollections.map((d) => ({
      id: d.id,
      date: d.date.toISOString(),
      amount: d.amount,
    })),
  }));

  const ottTiles: OttMovieTile[] = movies
    .map((m) => ({
      id: m.id,
      title: m.title,
      posterUrl: m.posterUrl,
      providers: m.ottProviders
        .filter((p) => p.type === "stream")
        .map((p) => ({ name: p.name, logoUrl: p.logoUrl })),
    }))
    .filter((m) => m.providers.length > 0);

  const availableMonths = extractAvailableMonths(movies);
  const currentMonth = getCurrentMonthKey(now);
  const selectedMonth = availableMonths[0] ?? currentMonth;
  const monthlyTotalRevenue = movies
    .filter((m) => getMonthKey(m.releaseDate) === selectedMonth)
    .reduce((sum, m) => sum + (m.achievedCollection ?? 0), 0);

  const top3Movies = withRevenue.slice(0, 3);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header + Admin Controls */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div>
          <h1 className="bg-linear-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-xl font-extrabold tracking-tight text-transparent sm:text-3xl">
            Family Cinema Hub
          </h1>
          <p className="mt-0.5 hidden text-sm text-neutral-400 sm:block">
            {RELEASE_WINDOW_DAYS}-day theatrical runs, upcoming releases, OTT drops &amp; collections.
          </p>
        </div>

        {loggedIn && (
          <div className="flex items-center gap-2">
            <SyncMoviesButton />
            <Suspense fallback={null}>
              <WeeklyImportModal />
            </Suspense>
            <Button
              asChild
              size="sm"
              className="hidden shrink-0 rounded-full bg-[#F5C451] px-4 font-bold text-zinc-950 shadow-sm hover:bg-amber-300 md:inline-flex"
            >
              <Link href="/movies/add">+ Add movie</Link>
            </Button>
          </div>
        )}
      </div>

      {/* 1-Tap Language Filter Bar */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
        {(["all", ...MOVIE_LANGUAGES] as const).map((lang) => {
          const active = selectedLang === lang;
          const href = lang === "all" ? "/" : `/?lang=${encodeURIComponent(lang)}`;
          return (
            <Link
              key={lang}
              href={href}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? "border-transparent bg-linear-to-r from-indigo-500 via-violet-500 to-cyan-500 text-white shadow-md shadow-indigo-950/50"
                  : "border-white/15 bg-white/4 text-neutral-200 backdrop-blur-md hover:bg-white/10 hover:text-white"
              }`}
            >
              {lang === "all" ? "All Languages" : lang}
            </Link>
          );
        })}
      </div>

      {/* Edge-to-Edge Morphing Hero */}
      <HomeSpotlightCarousel movies={spotlightItems} loggedIn={loggedIn} />

      {/* Compact 4-Stat Pulse Strip */}
      <div className="grid grid-cols-4 gap-1.5 sm:gap-3">
        <Link
          href="/movies"
          className="flex flex-col items-center justify-center rounded-xl border border-white/15 bg-white/4 px-2 py-2.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl transition-colors hover:border-indigo-400/50 sm:flex-row sm:justify-start sm:gap-3 sm:rounded-2xl sm:p-4 sm:text-left"
        >
          <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 sm:flex">
            <Film className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-medium text-neutral-400 sm:text-xs">
              Movies
            </p>
            <p className="text-sm font-extrabold text-white sm:text-lg">
              <AnimatedCounter value={movies.length} />
            </p>
          </div>
        </Link>

        <a
          href="#now-showing"
          className="flex flex-col items-center justify-center rounded-xl border border-white/15 bg-white/4 px-2 py-2.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl transition-colors hover:border-cyan-400/50 sm:flex-row sm:justify-start sm:gap-3 sm:rounded-2xl sm:p-4 sm:text-left"
        >
          <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300 sm:flex">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-medium text-neutral-400 sm:text-xs">
              In Run
            </p>
            <p className="text-sm font-extrabold text-cyan-300 sm:text-lg">
              <AnimatedCounter value={nowShowing.length} />
            </p>
          </div>
        </a>

        <a
          href="#upcoming"
          className="flex flex-col items-center justify-center rounded-xl border border-white/15 bg-white/4 px-2 py-2.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl transition-colors hover:border-violet-400/50 sm:flex-row sm:justify-start sm:gap-3 sm:rounded-2xl sm:p-4 sm:text-left"
        >
          <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300 sm:flex">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-medium text-neutral-400 sm:text-xs">
              Upcoming
            </p>
            <p className="text-sm font-extrabold text-violet-300 sm:text-lg">
              <AnimatedCounter value={upcoming.length} />
            </p>
          </div>
        </a>

        <div className="flex flex-col items-center justify-center rounded-xl border border-white/15 bg-white/4 px-2 py-2.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl sm:flex-row sm:justify-start sm:gap-3 sm:rounded-2xl sm:p-4 sm:text-left">
          <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 sm:flex">
            <Trophy className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[10px] font-medium text-neutral-400 sm:text-xs">
              {formatMonthLabel(selectedMonth).split(" ")[0]}
            </p>
            <p className="truncate text-sm font-extrabold text-emerald-300 sm:text-lg">
              {formatCrore(monthlyTotalRevenue)}
            </p>
          </div>
        </div>
      </div>

      {/* Poster-Pure Rail 1: In Theaters Now */}
      <FadeInSection>
      <section id="now-showing" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white sm:text-xl">
            <Clapperboard className="h-5 w-5 text-cyan-400" />
            In Theaters Now
            <Badge
              variant="secondary"
              className="rounded-full bg-white/10 text-xs text-neutral-200"
            >
              {nowShowing.length}
            </Badge>
          </h2>
          <Link
            href="/movies?status=now-showing"
            className="text-xs font-semibold text-cyan-400 hover:underline"
          >
            View all →
          </Link>
        </div>

        {nowShowing.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/3 p-8 text-center text-sm text-neutral-400">
            No movies in their {RELEASE_WINDOW_DAYS}-day theatrical run right now.
          </div>
        ) : (
          <StaggerList className="no-scrollbar flex w-full snap-x snap-mandatory gap-3 overflow-x-auto sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible lg:grid-cols-5">
            {nowShowing.slice(0, 10).map((movie) => (
              <StaggerItem
                key={movie.id}
                className="w-36 shrink-0 snap-start sm:w-auto"
              >
                <PosterRailCard movie={movie} />
              </StaggerItem>
            ))}
          </StaggerList>
        )}
      </section>
      </FadeInSection>

      {/* Poster-Pure Rail 2: Coming Soon */}
      <FadeInSection delay={0.04}>
      <section id="upcoming" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white sm:text-xl">
            <Calendar className="h-5 w-5 text-violet-400" />
            Coming Soon
            <Badge
              variant="secondary"
              className="rounded-full bg-white/10 text-xs text-neutral-200"
            >
              {upcoming.length}
            </Badge>
          </h2>
          <Link
            href="/calendar"
            className="text-xs font-semibold text-violet-400 hover:underline"
          >
            Calendar →
          </Link>
        </div>

        {upcoming.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/3 p-8 text-center text-sm text-neutral-400">
            No upcoming releases scheduled yet.
          </div>
        ) : (
          <StaggerList className="no-scrollbar flex w-full snap-x snap-mandatory gap-3 overflow-x-auto sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible lg:grid-cols-5">
            {upcoming.slice(0, 10).map((movie) => (
              <StaggerItem
                key={movie.id}
                className="w-36 shrink-0 snap-start sm:w-auto"
              >
                <PosterRailCard movie={movie} />
              </StaggerItem>
            ))}
          </StaggerList>
        )}
      </section>
      </FadeInSection>

      {/* OTT Platform Tiles Hub */}
      <FadeInSection delay={0.04}>
        <HomeOttHub movies={ottTiles} />
      </FadeInSection>

      {/* Clean Home Top 3 Box Office (Only Movies With Logged Revenue) */}
      <FadeInSection delay={0.04}>
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white sm:text-xl">
            <Trophy className="h-5 w-5 text-[#F5C451]" />
            Top Box Office
          </h2>
          <Link
            href="/leaderboard"
            className="text-xs font-semibold text-[#F5C451] hover:underline"
          >
            Full Leaderboard →
          </Link>
        </div>

        {top3Movies.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/3 p-6 text-center text-sm text-neutral-400">
            Log daily collections on any movie to see the Top 3 Box Office winners here.
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            {top3Movies.map((movie, idx) => {
              const rank = idx + 1;
              const verdict = getVerdictBadge(
                movie.targetCollection,
                movie.achievedCollection,
                movie.verdict
              );
              const ringClass =
                rank === 1
                  ? "border-[#F5C451]/70 shadow-[0_0_25px_-5px_rgba(245,196,81,0.3)]"
                  : rank === 2
                    ? "border-slate-300/40"
                    : "border-orange-400/40";
              return (
                <Link
                  key={movie.id}
                  href={`/movies/${movie.id}`}
                  className={`group relative aspect-2/3 overflow-hidden rounded-2xl border bg-[#121521] shadow-xl transition-transform duration-300 hover:-translate-y-1 ${ringClass}`}
                >
                  {movie.posterUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={movie.posterUrl}
                      alt={movie.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-indigo-950 p-2 text-center text-xs font-bold text-white">
                      {movie.title}
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black via-black/35 to-black/40" />

                  {/* Rank Badge */}
                  <div
                    className={`absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold shadow-md sm:h-7 sm:w-7 ${
                      rank === 1
                        ? "bg-amber-400 text-neutral-950"
                        : rank === 2
                          ? "bg-slate-200 text-neutral-950"
                          : "bg-orange-400 text-neutral-950"
                    }`}
                  >
                    {rank === 1 ? <Crown className="h-3.5 w-3.5" /> : `#${rank}`}
                  </div>

                  {/* Bottom Stats */}
                  <div className="absolute inset-x-0 bottom-0 p-2 sm:p-3">
                    <p className="truncate text-xs font-bold text-white sm:text-sm">
                      {movie.title}
                    </p>
                    <p className="text-xs font-extrabold text-emerald-400 sm:text-base">
                      {formatCrore(movie.achievedCollection)}
                    </p>
                    <div className="mt-0.5 hidden items-center gap-1.5 sm:flex">
                      <span className="text-[10px] text-neutral-300">
                        {formatDate(movie.releaseDate)}
                      </span>
                      {verdict && (
                        <span className="rounded bg-white/15 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                          {verdict.label}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
      </FadeInSection>
    </div>
  );
}
