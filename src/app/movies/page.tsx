import Link from "next/link";
import { getAllMovies } from "@/lib/movies";
import { isLoggedIn } from "@/lib/session";
import { MovieCard } from "@/components/movie-card";
import { Button } from "@/components/ui/button";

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
          <Button
            asChild
            className="rounded-full bg-linear-to-r from-indigo-600 to-violet-600 shadow-sm shadow-indigo-900/20 hover:from-indigo-500 hover:to-violet-500"
          >
            <Link href="/movies/add">+ Add movie</Link>
          </Button>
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
