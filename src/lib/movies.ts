import "server-only";
import { connectToDatabase } from "@/lib/db/mongodb";
import { MovieModel, type MovieAttributes } from "@/lib/db/models/movie.model";
import { PersonModel } from "@/lib/db/models/person.model";
import { ProductionHouseModel } from "@/lib/db/models/production-house.model";

export interface DailyCollection {
  id: string;
  date: Date;
  amount: number;
}

export interface Movie {
  id: string;
  title: string;
  actorId: string | null;
  actor: string;
  actressId: string | null;
  actress: string;
  directorId: string | null;
  director: string;
  productionHouseId: string | null;
  productionHouse: string;
  releaseDate: Date;
  targetCollection: number | null;
  achievedCollection: number | null;
  dailyCollections: DailyCollection[];
}

type LeanMovie = MovieAttributes & { _id: { toString(): string } };

function idToString(id: unknown): string | null {
  if (id == null) return null;
  return (id as { toString(): string }).toString();
}

async function hydrateMovies(docs: LeanMovie[]): Promise<Movie[]> {
  const personIds = new Set<string>();
  const houseIds = new Set<string>();

  for (const doc of docs) {
    const actorId = idToString(doc.actorId);
    const actressId = idToString(doc.actressId);
    const directorId = idToString(doc.directorId);
    const houseId = idToString(doc.productionHouseId);
    if (actorId) personIds.add(actorId);
    if (actressId) personIds.add(actressId);
    if (directorId) personIds.add(directorId);
    if (houseId) houseIds.add(houseId);
  }

  const [people, houses] = await Promise.all([
    personIds.size
      ? PersonModel.find({ _id: { $in: [...personIds] } }).lean<
          { _id: { toString(): string }; name: string }[]
        >()
      : Promise.resolve([]),
    houseIds.size
      ? ProductionHouseModel.find({ _id: { $in: [...houseIds] } }).lean<
          { _id: { toString(): string }; name: string }[]
        >()
      : Promise.resolve([]),
  ]);

  const personMap = new Map(people.map((p) => [p._id.toString(), p.name]));
  const houseMap = new Map(houses.map((h) => [h._id.toString(), h.name]));

  return docs.map((doc) => {
    const dailyCollections = (doc.dailyCollections ?? [])
      .map((entry) => ({
        id: entry._id.toString(),
        date: entry.date,
        amount: entry.amount,
      }))
      .sort((a, b) => b.date.getTime() - a.date.getTime());

    const achievedCollection = dailyCollections.length
      ? dailyCollections.reduce((sum, entry) => sum + entry.amount, 0)
      : null;

    const actorId = idToString(doc.actorId);
    const actressId = idToString(doc.actressId);
    const directorId = idToString(doc.directorId);
    const productionHouseId = idToString(doc.productionHouseId);

    return {
      id: doc._id.toString(),
      title: doc.title,
      actorId,
      actor: actorId ? personMap.get(actorId) ?? "" : "",
      actressId,
      actress: actressId ? personMap.get(actressId) ?? "" : "",
      directorId,
      director: directorId ? personMap.get(directorId) ?? "" : "",
      productionHouseId,
      productionHouse: productionHouseId ? houseMap.get(productionHouseId) ?? "" : "",
      releaseDate: doc.releaseDate,
      targetCollection: doc.targetCollection ?? null,
      achievedCollection,
      dailyCollections,
    };
  });
}

export async function getAllMovies(): Promise<Movie[]> {
  await connectToDatabase();
  const docs = await MovieModel.find().sort({ releaseDate: 1 }).lean<LeanMovie[]>();
  return hydrateMovies(docs);
}

export async function getMovieById(id: string): Promise<Movie | null> {
  await connectToDatabase();
  const doc = await MovieModel.findById(id).lean<LeanMovie | null>();
  if (!doc) return null;
  const [movie] = await hydrateMovies([doc]);
  return movie;
}
