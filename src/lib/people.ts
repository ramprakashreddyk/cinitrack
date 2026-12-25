import "server-only";
import { connectToDatabase } from "@/lib/db/mongodb";
import { MovieModel } from "@/lib/db/models/movie.model";
import { PersonModel } from "@/lib/db/models/person.model";
import type { PaginatedResult } from "@/lib/pagination";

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

export async function getPaginatedPeople({
  page = 1,
  limit = 18,
  query = "",
}: {
  page?: number;
  limit?: number;
  query?: string;
}): Promise<PaginatedResult<Person>> {
  await connectToDatabase();
  const trimmed = query.trim();
  const filter = trimmed
    ? { name: { $regex: trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } }
    : {};

  const total = await PersonModel.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const skip = (safePage - 1) * limit;

  const docs = await PersonModel.find(filter)
    .sort({ name: 1 })
    .skip(skip)
    .limit(limit)
    .lean<{ _id: { toString(): string }; name: string }[]>();

  return {
    items: docs.map((doc) => ({ id: doc._id.toString(), name: doc.name })),
    total,
    page: safePage,
    limit,
    totalPages,
  };
}

export async function isPersonInUse(id: string): Promise<boolean> {
  await connectToDatabase();
  const inUse = await MovieModel.exists({
    $or: [{ actorId: id }, { actressId: id }, { directorId: id }],
  });
  return Boolean(inUse);
}
