import Link from "next/link";
import type { Movie } from "@/lib/movies";
import { formatDate } from "@/lib/format";
import { CollectionBar } from "@/components/collection-bar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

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
    <Card className="group flex h-full flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-900/10">
      <div className="h-1 w-full bg-linear-to-r from-indigo-500 via-violet-500 to-fuchsia-500 opacity-70 transition-opacity group-hover:opacity-100" />
      <CardContent className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold text-neutral-900">
              {movie.title}
            </h3>
            <p className="text-sm text-neutral-500">{formatDate(movie.releaseDate)}</p>
          </div>
          {loggedIn && (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="shrink-0 rounded-full border-indigo-200 text-indigo-700 hover:border-indigo-600 hover:bg-indigo-600 hover:text-white"
            >
              <Link href={`/movies/edit/${movie.id}`}>Edit</Link>
            </Button>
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
      </CardContent>
    </Card>
  );
}
