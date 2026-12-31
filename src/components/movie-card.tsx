import Link from "next/link";
import { Clock, Star, Tv } from "lucide-react";
import type { Movie } from "@/lib/movies";
import {
  getDayNumberFromRelease,
  getMovieReleaseStatus,
  RELEASE_WINDOW_DAYS,
} from "@/lib/dates";
import {
  formatDate,
  getResolvedVerdictKey,
  getVerdictBadge,
} from "@/lib/format";
import { CollectionBar } from "@/components/collection-bar";
import { QuickCollectionModal } from "@/components/quick-collection-modal";
import { TrailerModal } from "@/components/trailer-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function getCountdownLabel(releaseDate: Date): string | null {
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const relUtc = Date.UTC(
    releaseDate.getUTCFullYear(),
    releaseDate.getUTCMonth(),
    releaseDate.getUTCDate()
  );
  const diffDays = Math.round((relUtc - todayUtc) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return null;
  if (diffDays === 1) return "Tomorrow";
  if (diffDays <= 20) return `In ${diffDays}d`;
  return null;
}

function formatRuntime(minutes: number | null): string | null {
  if (!minutes || minutes <= 0) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

const POSTER_FALLBACK_GRADIENTS: Record<string, string> = {
  Telugu: "from-indigo-900 via-violet-900 to-slate-950",
  Hindi: "from-rose-900 via-amber-900 to-slate-950",
  Tamil: "from-emerald-900 via-teal-900 to-slate-950",
  Malayalam: "from-cyan-900 via-sky-900 to-slate-950",
  Kannada: "from-amber-900 via-orange-900 to-slate-950",
  English: "from-slate-800 via-zinc-900 to-neutral-950",
  "Pan-India": "from-fuchsia-900 via-indigo-900 to-slate-950",
};

const DARK_VERDICT_CLASSES: Record<string, string> = {
  Blockbuster: "border-emerald-400/40 bg-emerald-500/20 text-emerald-300",
  "Super Hit": "border-teal-400/40 bg-teal-500/20 text-teal-300",
  Hit: "border-green-400/40 bg-green-500/20 text-green-300",
  Average: "border-amber-400/40 bg-amber-500/20 text-amber-300",
  Flop: "border-rose-400/40 bg-rose-500/20 text-rose-300",
};

export function MovieCard({
  movie,
  loggedIn,
}: {
  movie: Movie;
  loggedIn: boolean;
}) {
  const { status, dayNumber } = getMovieReleaseStatus(movie.releaseDate);
  const isInRun = status === "now-showing";
  const verdictKey = getResolvedVerdictKey(
    movie.targetCollection,
    movie.achievedCollection,
    movie.verdict,
    isInRun
  );
  const verdict = getVerdictBadge(
    movie.targetCollection,
    movie.achievedCollection,
    movie.verdict,
    isInRun
  );
  const recentDays = [...movie.dailyCollections]
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(-2)
    .map((entry) => ({
      id: entry.id,
      dayNum: getDayNumberFromRelease(movie.releaseDate, entry.date),
      amount: entry.amount,
    }));

  const countdown =
    status === "upcoming" ? getCountdownLabel(movie.releaseDate) : null;
  const runtimeLabel = formatRuntime(movie.runtime);
  const streamOtt = movie.ottProviders.find((p) => p.type === "stream");
  const fallbackGrad =
    (movie.language && POSTER_FALLBACK_GRADIENTS[movie.language]) ||
    "from-indigo-950 via-slate-900 to-neutral-950";

  const borderAccent =
    verdictKey === "blockbuster" || verdictKey === "super-hit"
      ? "border-emerald-500/30"
      : status === "now-showing"
        ? "border-indigo-500/30"
        : "border-white/10";

  return (
    <div
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-[#121521]/90 text-neutral-100 shadow-lg shadow-black/30 transition-all duration-200 active:scale-[0.98] hover:-translate-y-1 hover:border-indigo-400/50 ${borderAccent}`}
    >
      {/* 4:5 Mobile / 3:4 Desktop Cinema Poster Header */}
      <div className="relative aspect-4/5 w-full overflow-hidden bg-neutral-950 sm:aspect-3/4">
        <Link href={`/movies/${movie.id}`} className="block h-full w-full">
          {movie.posterUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={movie.posterUrl}
              alt={movie.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div
              className={`flex h-full w-full flex-col justify-between bg-linear-to-br p-4 text-white ${fallbackGrad}`}
            >
              <span className="text-[10px] font-semibold uppercase tracking-widest text-white/60">
                {movie.language ?? "Cinema"}
              </span>
              <div className="space-y-1">
                <p className="line-clamp-3 text-base font-extrabold leading-tight tracking-tight text-white sm:text-lg">
                  {movie.title}
                </p>
                <p className="text-xs text-white/70">
                  {movie.director || formatDate(movie.releaseDate)}
                </p>
              </div>
              <span className="text-[10px] text-white/50">Box Office</span>
            </div>
          )}
        </Link>

        {/* Bottom Scrim */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-[#121521] via-black/55 to-transparent" />

        {/* Top-Left Status / Verdict Pill */}
        <div className="absolute left-2 top-2 flex flex-wrap items-center gap-1">
          {status === "now-showing" && dayNumber != null && (
            <Badge className="border-0 bg-indigo-600/95 px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm backdrop-blur-xs">
              Day {dayNumber}/{RELEASE_WINDOW_DAYS}
            </Badge>
          )}
          {verdict && (
            <Badge
              variant="outline"
              className={`px-2 py-0.5 text-[10px] font-semibold shadow-sm backdrop-blur-md ${
                DARK_VERDICT_CLASSES[verdict.label] ?? verdict.className
              }`}
            >
              {verdict.label}
            </Badge>
          )}
          {status === "upcoming" && (
            <Badge className="border-0 bg-amber-400/95 px-2 py-0.5 text-[10px] font-bold text-neutral-950 shadow-sm backdrop-blur-xs">
              {countdown ?? "Upcoming"}
            </Badge>
          )}
        </div>

        {/* Top-Right Trailer Play */}
        {movie.trailerKey && (
          <div className="absolute right-2 top-2">
            <TrailerModal
              trailerKey={movie.trailerKey}
              movieTitle={movie.title}
              variant="icon"
            />
          </div>
        )}

        {/* Bottom Poster Overlay */}
        <div className="pointer-events-none absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 text-white">
          <div className="flex items-center gap-1">
            {movie.language && (
              <span className="rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-neutral-200 backdrop-blur-xs">
                {movie.language}
              </span>
            )}
            {movie.certification && (
              <span className="rounded border border-white/30 bg-black/40 px-1 py-0.5 text-[10px] font-semibold">
                {movie.certification}
              </span>
            )}
          </div>
          {movie.tmdbRating != null && movie.tmdbRating > 0 && (
            <span className="inline-flex items-center gap-0.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold text-amber-300 backdrop-blur-xs">
              <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
              {movie.tmdbRating.toFixed(1)}
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-3.5">
        <Link
          href={`/movies/${movie.id}`}
          className="line-clamp-1 text-sm font-bold text-white transition-colors hover:text-indigo-300 sm:text-base"
        >
          {movie.title}
        </Link>

        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-400">
          <span>{formatDate(movie.releaseDate)}</span>
          {runtimeLabel && (
            <span className="inline-flex items-center gap-0.5 text-neutral-500">
              • <Clock className="h-3 w-3" /> {runtimeLabel}
            </span>
          )}
        </div>

        {movie.genres.length > 0 && (
          <p className="mt-1 hidden truncate text-[11px] text-neutral-400 sm:block">
            {movie.genres.slice(0, 3).join(" • ")}
          </p>
        )}

        {/* Compact Credits */}
        <div className="mt-1.5 space-y-0.5 text-[11px] text-neutral-400 sm:mt-2 sm:text-xs">
          {movie.director && (
            <p className="truncate">
              <span className="text-neutral-500">Dir:</span>{" "}
              {movie.directorId ? (
                <Link
                  href={`/directors/${movie.directorId}`}
                  className="font-medium text-indigo-300 hover:underline"
                >
                  {movie.director}
                </Link>
              ) : (
                <span className="text-neutral-200">{movie.director}</span>
              )}
            </p>
          )}
          {(movie.actor || movie.actress) && (
            <p className="hidden truncate sm:block">
              <span className="text-neutral-500">Cast:</span>{" "}
              <span className="text-neutral-300">
                {[movie.actor, movie.actress].filter(Boolean).join(", ")}
              </span>
            </p>
          )}
        </div>

        {streamOtt && (
          <div className="mt-1.5 flex items-center gap-1 text-[10px] font-medium text-emerald-400 sm:text-[11px]">
            <Tv className="h-3 w-3 shrink-0" />
            <span className="truncate">On {streamOtt.name}</span>
          </div>
        )}

        {/* Day-Wise Strip + Collection Progress + Admin Actions */}
        <div className="mt-auto space-y-1.5 pt-2 sm:space-y-2 sm:pt-3">
          {recentDays.length > 0 && (
            <div className="flex items-center gap-1 overflow-hidden text-[10px] font-medium text-neutral-300">
              {recentDays.map((d) => (
                <span
                  key={d.id}
                  className="shrink-0 rounded bg-white/10 px-1.5 py-0.5"
                >
                  {d.dayNum != null ? `D${d.dayNum}:` : ""}
                  <strong className="ml-0.5 text-emerald-400">₹{d.amount}</strong>
                </span>
              ))}
            </div>
          )}
          <CollectionBar
            target={movie.targetCollection}
            achieved={movie.achievedCollection}
            compact
          />
          {loggedIn && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-2">
              <QuickCollectionModal
                movieId={movie.id}
                movieTitle={movie.title}
                releaseDate={movie.releaseDate}
                targetCollection={movie.targetCollection}
                dailyCollections={movie.dailyCollections}
              />
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-7 rounded-full border-white/15 bg-white/5 px-2.5 text-xs text-neutral-200 hover:border-indigo-400 hover:bg-indigo-600 hover:text-white"
              >
                <Link href={`/movies/edit/${movie.id}`}>Edit</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
