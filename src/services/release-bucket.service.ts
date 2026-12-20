import { connectToDatabase } from "@/lib/db/mongodb";
import { MovieModel, ReleaseBucketModel } from "@/lib/db/models";
import type { z } from "zod";
import type { releaseBucketSchema } from "@/lib/validations/movie.schema";

export type ReleaseBucketInput = z.infer<typeof releaseBucketSchema>;

export class ReleaseBucketServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function listReleaseBuckets(activeOnly = false) {
  await connectToDatabase();
  const filter = activeOnly ? { isActive: true } : {};
  return ReleaseBucketModel.find(filter)
    .sort({ displayOrder: 1, startDate: 1 })
    .lean();
}

export async function createReleaseBucket(input: ReleaseBucketInput) {
  await connectToDatabase();
  const baseSlug = toSlug(input.name) || "festival";
  let slug = baseSlug;
  let suffix = 1;
  while (await ReleaseBucketModel.exists({ slug })) {
    suffix++;
    slug = `${baseSlug}-${suffix}`;
  }

  const doc = await ReleaseBucketModel.create({
    name: input.name.trim(),
    slug,
    tagline: input.tagline?.trim() || null,
    startDate: input.startDate,
    endDate: input.endDate,
    accentColor: input.accentColor,
    isActive: input.isActive,
    displayOrder: input.displayOrder,
  });
  return doc.toObject();
}

export async function updateReleaseBucket(
  id: string,
  input: Partial<ReleaseBucketInput>
) {
  await connectToDatabase();
  const existing = await ReleaseBucketModel.findById(id);
  if (!existing) {
    throw new ReleaseBucketServiceError("Festival bucket not found", 404);
  }

  if (input.name !== undefined) existing.name = input.name.trim();
  if (input.tagline !== undefined) {
    existing.tagline = input.tagline?.trim() || null;
  }
  if (input.startDate !== undefined) existing.startDate = input.startDate;
  if (input.endDate !== undefined) existing.endDate = input.endDate;
  if (input.accentColor !== undefined) existing.accentColor = input.accentColor;
  if (input.isActive !== undefined) existing.isActive = input.isActive;
  if (input.displayOrder !== undefined) {
    existing.displayOrder = input.displayOrder;
  }

  if (existing.endDate < existing.startDate) {
    throw new ReleaseBucketServiceError(
      "End date must be on or after start date",
      400
    );
  }

  await existing.save();
  return existing.toObject();
}

export async function deleteReleaseBucket(id: string) {
  await connectToDatabase();
  await MovieModel.updateMany(
    { festivalBucketId: id },
    { $set: { festivalBucketId: null } }
  );
  const deleted = await ReleaseBucketModel.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new ReleaseBucketServiceError("Festival bucket not found", 404);
  }
  return { deleted: true };
}
