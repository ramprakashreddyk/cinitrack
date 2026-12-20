import { connectToDatabase } from "@/lib/db/mongodb";
import {
  MovieModel,
  MovieCreditModel,
  PersonModel,
} from "@/lib/db/models";
import type { MovieCreditBodyInput } from "@/lib/validations";

export class MovieCreditServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

async function assertMovieVisible(movieId: string, isAdmin: boolean) {
  const movie = await MovieModel.findById(movieId)
    .select("publicationStatus")
    .lean();

  if (!movie || (!isAdmin && movie.publicationStatus !== "PUBLISHED")) {
    throw new MovieCreditServiceError("Movie not found", 404);
  }
}

export async function listMovieCredits(movieId: string, isAdmin: boolean) {
  await connectToDatabase();
  await assertMovieVisible(movieId, isAdmin);

  return MovieCreditModel.find({ movieId })
    .populate({
      path: "personId",
      select: "name originalName profileImageUrl professions countryId",
      populate: { path: "countryId", select: "code name" },
    })
    .sort({ billingOrder: 1, createdAt: 1, _id: 1 })
    .lean();
}

export async function addMovieCredit(
  movieId: string,
  input: MovieCreditBodyInput
) {
  await connectToDatabase();

  const [movieExists, personExists] = await Promise.all([
    MovieModel.exists({ _id: movieId }),
    PersonModel.exists({ _id: input.personId }),
  ]);

  if (!movieExists) {
    throw new MovieCreditServiceError("Movie not found", 404);
  }
  if (!personExists) {
    throw new MovieCreditServiceError("Referenced person not found", 404);
  }

  const created = await MovieCreditModel.create({
    movieId,
    personId: input.personId,
    department: input.department,
    role: input.role.trim(),
    characterName: input.characterName?.trim() || null,
    billingOrder: input.billingOrder,
    isLead: input.isLead,
  });

  return MovieCreditModel.findById(created._id)
    .populate({
      path: "personId",
      select: "name originalName profileImageUrl professions countryId",
      populate: { path: "countryId", select: "code name" },
    })
    .lean();
}

export async function batchReplaceMovieCredits(
  movieId: string,
  credits: MovieCreditBodyInput[]
) {
  await connectToDatabase();

  const movieExists = await MovieModel.exists({ _id: movieId });
  if (!movieExists) {
    throw new MovieCreditServiceError("Movie not found", 404);
  }

  if (credits.length > 0) {
    const uniquePersonIds = Array.from(new Set(credits.map((c) => c.personId)));
    const foundCount = await PersonModel.countDocuments({
      _id: { $in: uniquePersonIds },
    });
    if (foundCount !== uniquePersonIds.length) {
      throw new MovieCreditServiceError(
        "One or more referenced people do not exist",
        404
      );
    }
  }

  await MovieCreditModel.deleteMany({ movieId });

  if (credits.length > 0) {
    const docs = credits.map((c, index) => ({
      movieId,
      personId: c.personId,
      department: c.department,
      role: c.role.trim(),
      characterName: c.characterName?.trim() || null,
      billingOrder: c.billingOrder ?? index,
      isLead: c.isLead ?? false,
    }));
    await MovieCreditModel.insertMany(docs);
  }

  return listMovieCredits(movieId, true);
}

export async function updateMovieCredit(
  movieId: string,
  creditId: string,
  input: Partial<MovieCreditBodyInput>
) {
  await connectToDatabase();

  const credit = await MovieCreditModel.findOne({ _id: creditId, movieId });
  if (!credit) {
    throw new MovieCreditServiceError("Movie credit not found", 404);
  }

  if (input.personId) {
    const personExists = await PersonModel.exists({ _id: input.personId });
    if (!personExists) {
      throw new MovieCreditServiceError("Referenced person not found", 404);
    }
    credit.personId = input.personId as unknown as typeof credit.personId;
  }

  if (input.department !== undefined) credit.department = input.department;
  if (input.role !== undefined) credit.role = input.role.trim();
  if (input.characterName !== undefined) {
    credit.characterName = input.characterName?.trim() || null;
  }
  if (input.billingOrder !== undefined) credit.billingOrder = input.billingOrder;
  if (input.isLead !== undefined) credit.isLead = input.isLead;

  await credit.save();

  return MovieCreditModel.findById(credit._id)
    .populate({
      path: "personId",
      select: "name originalName profileImageUrl professions countryId",
      populate: { path: "countryId", select: "code name" },
    })
    .lean();
}

export async function removeMovieCredit(movieId: string, creditId: string) {
  await connectToDatabase();

  const deleted = await MovieCreditModel.findOneAndDelete({
    _id: creditId,
    movieId,
  }).lean();

  if (!deleted) {
    throw new MovieCreditServiceError("Movie credit not found", 404);
  }

  return { deletedId: creditId };
}
