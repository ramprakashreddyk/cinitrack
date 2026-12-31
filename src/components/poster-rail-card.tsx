import Link from "next/link";
import type { Movie } from "@/lib/movies";
import { getMovieReleaseStatus, RELEASE_WINDOW_DAYS } from "@/lib/dates";
import { formatCrore, formatDate } from "@/lib/format";
import { TrailerModal } from "@/components/trailer-modal";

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

const POSTER_FALLBACK_GRADIENTS: Record<string, string> = {
  Telugu: "from-indigo-900 via-violet-900 to-slate-950",
  Hindi: "from-rose-900 via-amber-900 to-slate-950",
  Tamil: "from-emerald-900 via-teal-900 to-slate-950",
  Malayalam: "from-cyan-900 via-sky-900 to-slate-950",
  Kannada: "from-amber-900 via-orange-900 to-slate-950",
  English: "from-slate-800 via-zinc-900 to-neutral-950",
  "Pan-India": "from-fuchsia-900 via-indigo-900 to-slate-950",
};

export function PosterRailCard({ movie }: { movie: Movie }) {
  const { status, dayNumber } = getMovieReleaseStatus(movie.releaseDate);
  const countdown =
    status === "upcoming" ? getCountdownLabel(movie.releaseDate) : null;

  const fallbackGrad =
    (movie.language && POSTER_FALLBACK_GRADIENTS[movie.language]) ||
    "from-indigo-950 via-slate-900 to-neutral-950";

  const hasTarget =
    movie.targetCollection != null && movie.targetCollection > 0;
  const pct = hasTarget
    ? Math.round(
        ((movie.achievedCollection ?? 0) / movie.targetCollection!) * 100
      )
    : null;

  const topPill =
    status === "now-showing" && dayNumber != null
      ? `Day ${dayNumber}/${RELEASE_WINDOW_DAYS}`
      : status === "upcoming"
        ? countdown ?? "Upcoming"
        : movie.language ?? null;

  const bottomGlassText =
    movie.achievedCollection != null && movie.achievedCollection > 0
      ? `${formatCrore(movie.achievedCollection)}${pct != null ? ` • ${pct}%` : ""}`
      : `${formatDate(movie.releaseDate)}${movie.language ? ` • ${movie.language}` : ""}`;

  return (
    <div className="group relative aspect-2/3 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0e1324] shadow-lg shadow-black/50 transition-all duration-200 active:scale-[0.97] hover:-translate-y-1 hover:border-cyan-400/50">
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
            className={`flex h-full w-full flex-col justify-between bg-linear-to-br p-3.5 text-white ${fallbackGrad}`}
          >
            <span className="text-[10px] font-semibold uppercase tracking-widest text-white/60">
              {movie.language ?? "Cinema"}
            </span>
            <p className="line-clamp-3 text-base font-extrabold leading-tight text-white">
              {movie.title}
            </p>
            <span className="text-[10px] text-white/40">Box Office</span>
          </div>
        )}
      </Link>

      {/* Top Scrim & Floating Pill */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-linear-to-b from-black/70 to-transparent" />
      {topPill && (
        <span
          className={`pointer-events-none absolute left-2.5 top-2.5 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-sm backdrop-blur-md ${
            status === "upcoming"
              ? "bg-linear-to-r from-amber-300 to-orange-400 text-zinc-950"
              : "bg-linear-to-r from-indigo-500 to-cyan-500 text-white"
          }`}
        >
          {topPill}
        </span>
      )}

      {/* Top-Right Trailer Icon */}
      {movie.trailerKey && (
        <div className="absolute right-2 top-2">
          <TrailerModal
            trailerKey={movie.trailerKey}
            movieTitle={movie.title}
            variant="icon"
          />
        </div>
      )}

      {/* Bottom Gradient + Title + Single Glass Pill */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black via-black/75 to-transparent p-2.5 pt-10">
        <p className="truncate text-xs font-bold text-white sm:text-sm">
          {movie.title}
        </p>
        <div className="mt-1 inline-flex max-w-full items-center rounded-full border border-white/15 bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-neutral-100 backdrop-blur-md">
          <span className="truncate">{bottomGlassText}</span>
        </div>
      </div>
    </div>
  );
}
