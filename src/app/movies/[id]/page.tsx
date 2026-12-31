import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Film,
  Pencil,
  Star,
  Tv,
  User,
} from "lucide-react";
import { getMovieById } from "@/lib/movies";
import { isLoggedIn } from "@/lib/session";
import {
  getDayNumberFromRelease,
  getMovieReleaseStatus,
  RELEASE_WINDOW_DAYS,
} from "@/lib/dates";
import { formatCrore, formatDate, getVerdictBadge } from "@/lib/format";
import { paginateArray, parsePageParam } from "@/lib/pagination";
import { CollectionBar } from "@/components/collection-bar";
import { FamilyPoll } from "@/components/family-poll";
import { PaginationControls } from "@/components/pagination-controls";
import { QuickCollectionModal } from "@/components/quick-collection-modal";
import { TrailerModal } from "@/components/trailer-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const DAILY_LIMIT = 10;

function formatRuntime(minutes: number | null): string | null {
  if (!minutes || minutes <= 0) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function CastAvatarCard({
  role,
  name,
  photoUrl,
  href,
}: {
  role: string;
  name: string;
  photoUrl: string | null;
  href?: string;
}) {
  if (!name) return null;
  const inner = (
    <div className="flex items-center gap-3 rounded-xl border border-neutral-200/80 bg-neutral-50/60 p-2.5 transition-colors hover:border-indigo-200 hover:bg-indigo-50/40">
      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-neutral-200/70">
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoUrl}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-neutral-400">
            <User className="h-5 w-5" />
          </div>
        )}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-neutral-400">{role}</p>
        <p className="truncate text-sm font-semibold text-neutral-900">
          {name}
        </p>
      </div>
    </div>
  );

  return href ? (
    <Link href={href} className="block">
      {inner}
    </Link>
  ) : (
    inner
  );
}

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
    movie.verdict,
    status === "now-showing"
  );
  const runtimeLabel = formatRuntime(movie.runtime);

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
      ? entries.reduce(
          (best, cur) => (cur.amount > best.amount ? cur : best),
          entries[0]
        )
      : null;
  const maxDailyAmount = peakEntry?.amount ?? 0;
  const avgDaily =
    totalDays > 0 && movie.achievedCollection != null
      ? movie.achievedCollection / totalDays
      : null;

  const page = parsePageParam(resolvedSearch.page);
  const pagedEntries = paginateArray(entries, page, DAILY_LIMIT);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2 rounded-full">
          <Link href="/movies">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            All Movies
          </Link>
        </Button>
        {loggedIn && (
          <div className="flex flex-wrap items-center gap-2">
            <QuickCollectionModal
              movieId={movie.id}
              movieTitle={movie.title}
              releaseDate={movie.releaseDate}
              targetCollection={movie.targetCollection}
              dailyCollections={movie.dailyCollections}
            />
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
          </div>
        )}
      </div>

      {/* Cinematic Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-neutral-800/40 bg-neutral-900 text-white shadow-xl">
        {movie.backdropUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={movie.backdropUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
        ) : (
          <div className="absolute inset-0 bg-linear-to-br from-indigo-950 via-neutral-900 to-violet-950" />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-neutral-950 via-neutral-950/70 to-neutral-950/30" />

        <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-end sm:gap-7 sm:p-8">
          {/* Poster */}
          <div className="h-48 w-32 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-neutral-800 shadow-2xl sm:h-60 sm:w-40">
            {movie.posterUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={movie.posterUrl}
                alt={movie.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-neutral-500">
                <Film className="h-10 w-10" />
              </div>
            )}
          </div>

          {/* Hero Metadata */}
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {status === "now-showing" && dayNumber != null && (
                <Badge className="bg-indigo-500 text-white hover:bg-indigo-500">
                  Now Showing • Day {dayNumber}/{RELEASE_WINDOW_DAYS}
                </Badge>
              )}
              {status === "upcoming" && (
                <Badge className="bg-amber-500 text-neutral-950 hover:bg-amber-500">
                  Upcoming
                </Badge>
              )}
              {status === "released" && (
                <Badge className="bg-white/15 text-white hover:bg-white/15">
                  Released
                </Badge>
              )}
              {verdict && (
                <Badge variant="outline" className={verdict.className}>
                  {verdict.label}
                </Badge>
              )}
              {movie.language && (
                <Badge
                  variant="outline"
                  className="border-white/25 text-neutral-200"
                >
                  {movie.language}
                </Badge>
              )}
              {movie.certification && (
                <span className="rounded border border-white/30 px-1.5 py-0.5 text-xs font-semibold text-neutral-200">
                  {movie.certification}
                </span>
              )}
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
                {movie.title}
              </h1>
              {movie.tagline && (
                <p className="mt-1 text-sm italic text-neutral-300">
                  &ldquo;{movie.tagline}&rdquo;
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm text-neutral-300">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-neutral-400" />
                {formatDate(movie.releaseDate)}
              </span>
              {runtimeLabel && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-4 w-4 text-neutral-400" />
                  {runtimeLabel}
                </span>
              )}
              {movie.tmdbRating != null && movie.tmdbRating > 0 && (
                <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                  <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                  {movie.tmdbRating.toFixed(1)} / 10
                </span>
              )}
            </div>

            {movie.genres.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {movie.genres.map((g) => (
                  <span
                    key={g}
                    className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-neutral-200"
                  >
                    {g}
                  </span>
                ))}
              </div>
            )}

            {movie.trailerKey && (
              <div className="pt-1">
                <TrailerModal
                  trailerKey={movie.trailerKey}
                  movieTitle={movie.title}
                  variant="hero"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2-Column Clean Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Synopsis, OTT, Cast, Family Poll */}
        <div className="space-y-5 lg:col-span-5">
          {movie.overview && (
            <Card>
              <CardContent className="p-5">
                <h2 className="mb-2 text-sm font-semibold text-neutral-900">
                  Storyline
                </h2>
                <p className="text-sm leading-relaxed text-neutral-600">
                  {movie.overview}
                </p>
              </CardContent>
            </Card>
          )}

          {movie.ottProviders.length > 0 && (
            <Card>
              <CardContent className="p-5">
                <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-neutral-900">
                  <Tv className="h-4 w-4 text-emerald-600" />
                  Where to Watch (India)
                </h2>
                <div className="flex flex-wrap gap-2">
                  {movie.ottProviders.map((provider) => (
                    <div
                      key={`${provider.name}-${provider.type}`}
                      className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-1.5"
                    >
                      {provider.logoUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={provider.logoUrl}
                          alt={provider.name}
                          className="h-6 w-6 rounded-md object-cover"
                        />
                      )}
                      <div>
                        <p className="text-xs font-semibold text-neutral-900">
                          {provider.name}
                        </p>
                        <p className="text-[10px] capitalize text-neutral-500">
                          {provider.type === "stream" ? "Streaming" : provider.type}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="space-y-2.5 p-5">
              <h2 className="text-sm font-semibold text-neutral-900">
                Cast &amp; Crew
              </h2>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                <CastAvatarCard
                  role="Director"
                  name={movie.director}
                  photoUrl={movie.directorPhotoUrl}
                  href={
                    movie.directorId ? `/directors/${movie.directorId}` : undefined
                  }
                />
                <CastAvatarCard
                  role="Actor"
                  name={movie.actor}
                  photoUrl={movie.actorPhotoUrl}
                  href={movie.actorId ? `/people/${movie.actorId}` : undefined}
                />
                <CastAvatarCard
                  role="Actress"
                  name={movie.actress}
                  photoUrl={movie.actressPhotoUrl}
                  href={
                    movie.actressId ? `/people/${movie.actressId}` : undefined
                  }
                />
                <CastAvatarCard
                  role="Music Director"
                  name={movie.musicDirector}
                  photoUrl={movie.musicDirectorPhotoUrl}
                  href={
                    movie.musicDirectorId
                      ? `/people/${movie.musicDirectorId}`
                      : undefined
                  }
                />
                <CastAvatarCard
                  role="Production Studio"
                  name={movie.productionHouse}
                  photoUrl={null}
                  href={
                    movie.productionHouseId
                      ? `/studios/${movie.productionHouseId}`
                      : undefined
                  }
                />
              </div>
            </CardContent>
          </Card>

          <FamilyPoll movieId={movie.id} initialVotes={movie.familyVotes} />
        </div>

        {/* Right Column: Box Office Analytics & Daily History */}
        <div className="space-y-5 lg:col-span-7">
          <Card>
            <CardContent className="space-y-5 p-5 sm:p-6">
              <h2 className="text-base font-semibold text-neutral-900">
                Box Office Performance
              </h2>
              <CollectionBar
                target={movie.targetCollection}
                achieved={movie.achievedCollection}
              />

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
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
                  <p className="mt-0.5 text-base font-bold text-neutral-900">
                    {totalDays}
                  </p>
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
            <CardContent className="p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-neutral-900">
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
                          ? Math.max(
                              4,
                              Math.round((entry.amount / maxDailyAmount) * 100)
                            )
                          : 0;
                      const delta = holdDropById.get(entry.id);
                      const entryDayNum = getDayNumberFromRelease(
                        movie.releaseDate,
                        entry.date
                      );
                      return (
                        <div key={entry.id} className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              {entryDayNum != null && (
                                <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-bold text-indigo-700">
                                  Day {entryDayNum}
                                </span>
                              )}
                              <span className="font-medium text-neutral-700">
                                {formatDate(entry.date)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              {delta !== undefined && (
                                <span
                                  className={`text-xs font-medium ${
                                    delta >= 0
                                      ? "text-emerald-600"
                                      : "text-rose-600"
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
      </div>
    </div>
  );
}
