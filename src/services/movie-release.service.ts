import { connectToDatabase } from "@/lib/db/mongodb";
import {
  CompanyModel,
  CountryModel,
  MovieModel,
  MovieReleaseModel,
} from "@/lib/db/models";
import {
  RELEASE_STATUSES_BY_TYPE,
  isValidReleaseStatus,
  computeEffectiveReleaseStatus,
} from "@/constants/movie-status";
import type { MovieReleaseInput } from "@/lib/validations";
import type { MovieReleaseStatus, ReleaseDatePrecision, ReleaseType } from "@/types";
import { getMovieById } from "@/services/movie.service";

export class MovieReleaseServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

export type MovieReleaseBody = Omit<MovieReleaseInput, "movieId">;

function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    (err as { code?: number }).code === 11000
  );
}

function duplicateError() {
  return new MovieReleaseServiceError(
    "A release for this movie, country and release type already exists",
    409
  );
}

function assertStatusForType(type: ReleaseType, status: string) {
  if (!isValidReleaseStatus(type, status)) {
    throw new MovieReleaseServiceError(
      `Status "${status}" is not valid for ${type} releases. Allowed: ${RELEASE_STATUSES_BY_TYPE[type].join(", ")}`,
      400
    );
  }
}

async function assertReferences(input: {
  countryId?: string;
  distributorId?: string | null;
}) {
  if (input.countryId) {
    if (!(await CountryModel.exists({ _id: input.countryId }))) {
      throw new MovieReleaseServiceError("Referenced country does not exist", 404);
    }
  }
  if (input.distributorId) {
    const ok = await CompanyModel.exists({
      _id: input.distributorId,
      type: { $in: ["DISTRIBUTION", "BOTH"] },
    });
    if (!ok) {
      throw new MovieReleaseServiceError(
        "Distributor does not exist or is not distribution-capable",
        404
      );
    }
  }
}

async function assertMovieExists(movieId: string) {
  if (!(await MovieModel.exists({ _id: movieId }))) {
    throw new MovieReleaseServiceError("Movie not found", 404);
  }
}

const POPULATE = [
  { path: "countryId", select: "code name" },
  { path: "distributorId", select: "name logoUrl" },
] as const;

/**
 * Enriches a lean release document with a computed effective status.
 * The stored status represents admin intent; the effective status is what
 * the public sees after date-crossing logic is applied automatically.
 */
function withEffectiveStatus<T extends {
  releaseStatus: string;
  releaseDate?: Date | null;
  releaseDatePrecision?: string;
}>(release: T): T & { effectiveStatus: string } {
  return {
    ...release,
    effectiveStatus: computeEffectiveReleaseStatus(
      release.releaseStatus as MovieReleaseStatus,
      release.releaseDate ?? null,
      (release.releaseDatePrecision ?? "EXACT") as ReleaseDatePrecision
    ),
  };
}

/**
 * Lists a movie's regional releases. Non-admins get 404 when the movie is
 * DRAFT / ARCHIVED (same rule as the movie itself).
 */
export async function listReleases(movieId: string, isAdmin: boolean) {
  await connectToDatabase();
  await getMovieById(movieId, isAdmin); // throws MovieServiceError 404
  let query = MovieReleaseModel.find({ movieId });
  for (const p of POPULATE) query = query.populate(p.path, p.select);
  const releases = await query.sort({ releaseDate: 1 }).lean();
  return releases.map(withEffectiveStatus);
}

export async function getReleaseById(movieId: string, releaseId: string) {
  await connectToDatabase();
  let query = MovieReleaseModel.findOne({ _id: releaseId, movieId });
  for (const p of POPULATE) query = query.populate(p.path, p.select);
  const release = await query.lean();
  if (!release) throw new MovieReleaseServiceError("Release not found", 404);
  return withEffectiveStatus(release);
}

export async function createRelease(movieId: string, input: MovieReleaseBody) {
  await connectToDatabase();
  await assertMovieExists(movieId);
  assertStatusForType(input.releaseType, input.releaseStatus);
  await assertReferences(input);

  if (
    await MovieReleaseModel.exists({
      movieId,
      countryId: input.countryId,
      releaseType: input.releaseType,
    })
  ) {
    throw duplicateError();
  }

  const precision = (input.releaseDatePrecision ?? "EXACT") as ReleaseDatePrecision;

  try {
    const created = await MovieReleaseModel.create({
      movieId,
      countryId: input.countryId,
      releaseType: input.releaseType,
      releaseStatus: input.releaseStatus as MovieReleaseStatus,
      releaseDate: input.releaseDate ?? null,
      releaseDatePrecision: precision,
      expectedReleaseWindow: input.expectedReleaseWindow?.trim() || null,
      certification: input.certification?.trim() || null,
      distributorId: input.distributorId ?? null,
      streamingPlatform: input.streamingPlatform?.trim() || null,
      notes: input.notes?.trim() || null,
    });
    return getReleaseById(movieId, created._id.toString());
  } catch (err) {
    if (isDuplicateKeyError(err)) throw duplicateError();
    throw err;
  }
}

export async function updateRelease(
  movieId: string,
  releaseId: string,
  input: Partial<MovieReleaseBody>
) {
  await connectToDatabase();
  const release = await MovieReleaseModel.findOne({ _id: releaseId, movieId });
  if (!release) throw new MovieReleaseServiceError("Release not found", 404);

  const nextType = input.releaseType ?? release.releaseType;
  const nextCountry = input.countryId ?? release.countryId.toString();
  const nextStatus = input.releaseStatus ?? release.releaseStatus;

  if (input.releaseType !== undefined || input.releaseStatus !== undefined) {
    assertStatusForType(nextType, nextStatus);
  }
  await assertReferences(input);

  if (input.releaseType !== undefined || input.countryId !== undefined) {
    const clash = await MovieReleaseModel.exists({
      _id: { $ne: releaseId },
      movieId,
      countryId: nextCountry,
      releaseType: nextType,
    });
    if (clash) throw duplicateError();
  }

  if (input.countryId !== undefined)
    release.countryId = input.countryId as unknown as typeof release.countryId;
  if (input.releaseType !== undefined) release.releaseType = input.releaseType;
  if (input.releaseStatus !== undefined)
    release.releaseStatus = input.releaseStatus as MovieReleaseStatus;
  if (input.releaseDate !== undefined)
    release.releaseDate = input.releaseDate ?? null;
  if (input.releaseDatePrecision !== undefined)
    release.releaseDatePrecision = input.releaseDatePrecision as ReleaseDatePrecision;
  if (input.expectedReleaseWindow !== undefined)
    release.expectedReleaseWindow = input.expectedReleaseWindow?.trim() || null;
  if (input.certification !== undefined)
    release.certification = input.certification?.trim() || null;
  if (input.distributorId !== undefined)
    release.distributorId = (input.distributorId ??
      null) as unknown as typeof release.distributorId;
  if (input.streamingPlatform !== undefined)
    release.streamingPlatform = input.streamingPlatform?.trim() || null;
  if (input.notes !== undefined) release.notes = input.notes?.trim() || null;

  try {
    await release.save();
  } catch (err) {
    if (isDuplicateKeyError(err)) throw duplicateError();
    throw err;
  }
  return getReleaseById(movieId, releaseId);
}

export async function deleteRelease(movieId: string, releaseId: string) {
  await connectToDatabase();
  const result = await MovieReleaseModel.deleteOne({ _id: releaseId, movieId });
  if (result.deletedCount === 0) {
    throw new MovieReleaseServiceError("Release not found", 404);
  }
  return { deletedId: releaseId };
}
