import "server-only";
import { connectToDatabase } from "@/lib/db/mongodb";
import { MovieModel } from "@/lib/db/models/movie.model";
import { ProductionHouseModel } from "@/lib/db/models/production-house.model";

export interface ProductionHouse {
  id: string;
  name: string;
}

export async function getAllProductionHouses(): Promise<ProductionHouse[]> {
  await connectToDatabase();
  const docs = await ProductionHouseModel.find()
    .sort({ name: 1 })
    .lean<{ _id: { toString(): string }; name: string }[]>();
  return docs.map((doc) => ({ id: doc._id.toString(), name: doc.name }));
}

export async function isProductionHouseInUse(id: string): Promise<boolean> {
  await connectToDatabase();
  const inUse = await MovieModel.exists({ productionHouseId: id });
  return Boolean(inUse);
}
