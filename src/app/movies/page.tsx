import Link from "next/link";
import { getAllMovies } from "@/lib/movies";
import { isLoggedIn } from "@/lib/session";
import { MovieCard } from "@/components/movie-card";

export default async function MoviesPage() {
  const [movies, loggedIn] = await Promise.all([getAllMovies(), isLoggedIn()]);

  const sorted = [...movies].sort(
    (a, b) => b.releaseDate.getTime() - a.releaseDate.getTime()
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold sm:text-2xl">All Movies</h1>
        {loggedIn && (
          <Link
            href="/movies/add"
            className="rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-700 sm:text-sm"
          >
            + Add movie
          </Link>
        )}
      </div>

      {sorted.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-300 bg-white/50 p-8 text-center text-sm text-neutral-500">
          No movies added yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((movie) => (
            <MovieCard key={movie.id} movie={movie} loggedIn={loggedIn} />
          ))}
        </div>
      )}
    </div>
  );
}
