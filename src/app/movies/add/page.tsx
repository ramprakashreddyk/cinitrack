import { addMovieAction } from "@/app/actions";
import { getAllPeople } from "@/lib/people";
import { getAllProductionHouses } from "@/lib/production-houses";
import { MovieForm } from "@/components/movie-form";

export default async function AddMoviePage() {
  const [people, productionHouses] = await Promise.all([
    getAllPeople(),
    getAllProductionHouses(),
  ]);

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-xl font-bold sm:text-2xl">Add Movie</h1>
      <div className="rounded-2xl border border-white/15 bg-white/4 p-6 backdrop-blur-xl shadow-sm sm:p-8">
        <MovieForm
          action={addMovieAction}
          people={people}
          productionHouses={productionHouses}
          submitLabel="Add movie"
        />
      </div>
    </div>
  );
}
