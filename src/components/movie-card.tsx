import Link from "next/link";
import type { Movie } from "@/lib/movies";
import { formatDate } from "@/lib/format";
import { CollectionBar } from "@/components/collection-bar";

function CastRow({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <p className="truncate text-sm text-neutral-600">
      <span className="text-neutral-400">{label}:</span> {value}
    </p>
  );
}

export function MovieCard({
  movie,
  loggedIn,
}: {
  movie: Movie;
  loggedIn: boolean;
}) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold text-neutral-900">
            {movie.title}
          </h3>
          <p className="text-sm text-neutral-500">{formatDate(movie.releaseDate)}</p>
        </div>
        {loggedIn && (
          <Link
            href={`/movies/edit/${movie.id}`}
            className="shrink-0 rounded-full border border-neutral-300 px-3 py-1 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
          >
            Edit
          </Link>
        )}
      </div>

      <div className="mt-3 space-y-0.5">
        <CastRow label="Director" value={movie.director} />
        <CastRow label="Actor" value={movie.actor} />
        <CastRow label="Actress" value={movie.actress} />
        <CastRow label="Production" value={movie.productionHouse} />
      </div>

      <div className="mt-auto pt-3">
        <CollectionBar target={movie.targetCollection} achieved={movie.achievedCollection} />
      </div>
    </div>
  );
}
