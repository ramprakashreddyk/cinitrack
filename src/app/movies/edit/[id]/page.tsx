import { notFound } from "next/navigation";
import { getMovieById } from "@/lib/movies";
import { getAllPeople } from "@/lib/people";
import { getAllProductionHouses } from "@/lib/production-houses";
import { updateMovieAction } from "@/app/actions";
import { MovieForm } from "@/components/movie-form";
import { DailyCollections } from "@/components/daily-collections";
import { DeleteMovieButton } from "@/components/delete-movie-button";

export default async function EditMoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [movie, people, productionHouses] = await Promise.all([
    getMovieById(id),
    getAllPeople(),
    getAllProductionHouses(),
  ]);

  if (!movie) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <h1 className="text-xl font-bold sm:text-2xl">Edit Movie</h1>
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <MovieForm
            action={updateMovieAction.bind(null, id)}
            movie={movie}
            people={people}
            productionHouses={productionHouses}
            submitLabel="Save changes"
          />
        </div>
        <div className="space-y-6">
          <DailyCollections movieId={id} entries={movie.dailyCollections} />
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
            <DeleteMovieButton id={id} />
          </div>
        </div>
      </div>
    </div>
  );
}
