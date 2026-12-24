import Link from "next/link";
import { getAllMovies } from "@/lib/movies";
import { isLoggedIn } from "@/lib/session";
import { startOfWeek, addDays } from "@/lib/dates";
import { MovieCard } from "@/components/movie-card";

export default async function HomePage() {
  const [movies, loggedIn] = await Promise.all([getAllMovies(), isLoggedIn()]);

  const now = new Date();
  const thisWeekStart = startOfWeek(now);
  const thisWeekEnd = addDays(thisWeekStart, 7);

  const nowShowing = movies
    .filter((m) => m.releaseDate >= thisWeekStart && m.releaseDate < thisWeekEnd)
    .sort((a, b) => a.releaseDate.getTime() - b.releaseDate.getTime());

  const upcoming = movies
    .filter((m) => m.releaseDate >= thisWeekEnd)
    .sort((a, b) => a.releaseDate.getTime() - b.releaseDate.getTime());

  const alreadyReleased = movies
    .filter((m) => m.releaseDate < thisWeekStart)
    .sort((a, b) => (b.achievedCollection ?? -1) - (a.achievedCollection ?? -1));

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold sm:text-2xl">Box Office Tracker</h1>
          <p className="mt-1 text-sm text-neutral-500">
            What&apos;s showing, what&apos;s next, and who&apos;s winning the race.
          </p>
        </div>
        {loggedIn && (
          <Link
            href="/movies/add"
            className="shrink-0 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-700 sm:text-sm"
          >
            + Add movie
          </Link>
        )}
      </div>

      <section>
        <h2 className="mb-4 text-xl font-bold sm:text-2xl">Now Showing</h2>
        {nowShowing.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-neutral-300 bg-white/50 p-8 text-center text-sm text-neutral-500">
            No releases logged for this week yet.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {nowShowing.map((movie) => (
              <MovieCard key={movie.id} movie={movie} loggedIn={loggedIn} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold sm:text-2xl">Upcoming</h2>
        {upcoming.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-neutral-300 bg-white/50 p-8 text-center text-sm text-neutral-500">
            No upcoming releases logged yet.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((movie) => (
              <MovieCard key={movie.id} movie={movie} loggedIn={loggedIn} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold sm:text-2xl">Already Released</h2>
        {alreadyReleased.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-neutral-300 bg-white/50 p-8 text-center text-sm text-neutral-500">
            No past releases logged yet.
          </p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {alreadyReleased.map((movie, index) => (
              <div key={movie.id} className="flex items-stretch gap-3">
                <span className="flex w-8 shrink-0 items-start justify-center pt-1 text-lg font-bold text-neutral-300">
                  {index + 1}
                </span>
                <div className="flex-1">
                  <MovieCard movie={movie} loggedIn={loggedIn} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
