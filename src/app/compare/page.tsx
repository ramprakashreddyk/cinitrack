import { GitCompareArrows } from "lucide-react";
import { getAllMovies } from "@/lib/movies";
import {
  MovieCompare,
  type ComparableMovie,
} from "@/components/movie-compare";

export default async function ComparePage() {
  const movies = await getAllMovies();
  const sorted = [...movies].sort(
    (a, b) =>
      (b.achievedCollection ?? -1) - (a.achievedCollection ?? -1) ||
      b.releaseDate.getTime() - a.releaseDate.getTime()
  );

  const comparable: ComparableMovie[] = sorted.map((m) => {
    const chronological = [...m.dailyCollections].sort(
      (a, b) => a.date.getTime() - b.date.getTime()
    );
    const dailyAmounts = chronological.map((d) => d.amount);
    const daysLogged = dailyAmounts.length;
    const day1 = dailyAmounts[0] ?? null;
    const days3 =
      daysLogged > 0
        ? dailyAmounts.slice(0, 3).reduce((s, a) => s + a, 0)
        : null;
    const week1 =
      daysLogged > 0
        ? dailyAmounts.slice(0, 7).reduce((s, a) => s + a, 0)
        : null;
    const peakDay = daysLogged > 0 ? Math.max(...dailyAmounts) : null;
    const dailyAvg =
      daysLogged > 0 && m.achievedCollection != null
        ? m.achievedCollection / daysLogged
        : null;

    return {
      id: m.id,
      title: m.title,
      posterUrl: m.posterUrl,
      releaseDate: m.releaseDate.toISOString(),
      language: m.language,
      director: m.director,
      actor: m.actor,
      actress: m.actress,
      productionHouse: m.productionHouse,
      targetCollection: m.targetCollection,
      achievedCollection: m.achievedCollection,
      verdict: m.verdict,
      day1,
      days3,
      week1,
      peakDay,
      dailyAvg,
      daysLogged,
      dailyAmounts,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
          <GitCompareArrows className="h-6 w-6 text-indigo-600" />
          Head-to-Head Comparison
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Compare up to 3 movies side-by-side across Opening Day, Weekend, Week 1,
          and lifetime box office.
        </p>
      </div>

      <MovieCompare movies={comparable} />
    </div>
  );
}
