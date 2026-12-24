import "server-only";
import { connectToDatabase } from "@/lib/db/mongodb";
import { MovieModel } from "@/lib/db/models/movie.model";
import { PersonModel } from "@/lib/db/models/person.model";

export interface Person {
  id: string;
  name: string;
}

export async function getAllPeople(): Promise<Person[]> {
  await connectToDatabase();
  const docs = await PersonModel.find()
    .sort({ name: 1 })
    .lean<{ _id: { toString(): string }; name: string }[]>();
  return docs.map((doc) => ({ id: doc._id.toString(), name: doc.name }));
}

export async function isPersonInUse(id: string): Promise<boolean> {
  await connectToDatabase();
  const inUse = await MovieModel.exists({
    $or: [{ actorId: id }, { actressId: id }, { directorId: id }],
  });
  return Boolean(inUse);
}
