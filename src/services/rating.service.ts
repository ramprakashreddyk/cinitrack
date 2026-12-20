import mongoose, { type ClientSession } from "mongoose";
import { connectToDatabase } from "@/lib/db/mongodb";
import { MovieModel, RatingModel } from "@/lib/db/models";

export class RatingServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

export async function recalculateMovieRatingAggregates(
  movieId: string,
  session?: ClientSession
) {
  const agg = await RatingModel.aggregate<{
    _id: null;
    ratingSum: number;
    ratingCount: number;
  }>([
    { $match: { movieId: new mongoose.Types.ObjectId(movieId) } },
    {
      $group: {
        _id: null,
        ratingSum: { $sum: "$score" },
        ratingCount: { $sum: 1 },
      },
    },
  ]).session(session ?? null);

  const ratingSum = agg[0]?.ratingSum ?? 0;
  const ratingCount = agg[0]?.ratingCount ?? 0;
  const averageRating =
    ratingCount > 0 ? Number((ratingSum / ratingCount).toFixed(2)) : 0;

  await MovieModel.findByIdAndUpdate(
    movieId,
    { $set: { ratingSum, ratingCount, averageRating } },
    { session }
  );

  return { ratingSum, ratingCount, averageRating };
}

function isUnsupportedTransactionError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : "";
  return (
    msg.includes("Transaction numbers are only allowed") ||
    msg.includes("replica set")
  );
}

export async function upsertRating(
  userId: string,
  movieId: string,
  score: number
) {
  await connectToDatabase();

  const movie = await MovieModel.findById(movieId)
    .select("publicationStatus")
    .lean();
  if (!movie || movie.publicationStatus !== "PUBLISHED") {
    throw new RatingServiceError("Movie not found", 404);
  }

  let savedScore = score;
  let aggregates = { ratingSum: 0, ratingCount: 0, averageRating: 0 };

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const updated = await RatingModel.findOneAndUpdate(
        { userId, movieId },
        { $set: { score } },
        { upsert: true, new: true, runValidators: true, session }
      );
      savedScore = updated.score;
      aggregates = await recalculateMovieRatingAggregates(movieId, session);
    });
  } catch (err) {
    if (!isUnsupportedTransactionError(err)) {
      throw err;
    }
    const updated = await RatingModel.findOneAndUpdate(
      { userId, movieId },
      { $set: { score } },
      { upsert: true, new: true, runValidators: true }
    );
    savedScore = updated.score;
    aggregates = await recalculateMovieRatingAggregates(movieId);
  } finally {
    await session.endSession();
  }

  return {
    score: savedScore,
    ...aggregates,
  };
}

export async function deleteRating(userId: string, movieId: string) {
  await connectToDatabase();

  let aggregates = { ratingSum: 0, ratingCount: 0, averageRating: 0 };

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const deleted = await RatingModel.findOneAndDelete(
        { userId, movieId },
        { session }
      );
      if (!deleted) {
        throw new RatingServiceError("Rating not found", 404);
      }
      aggregates = await recalculateMovieRatingAggregates(movieId, session);
    });
  } catch (err) {
    if (!isUnsupportedTransactionError(err)) {
      throw err;
    }
    const deleted = await RatingModel.findOneAndDelete({ userId, movieId });
    if (!deleted) {
      throw new RatingServiceError("Rating not found", 404);
    }
    aggregates = await recalculateMovieRatingAggregates(movieId);
  } finally {
    await session.endSession();
  }

  return {
    deleted: true as const,
    ...aggregates,
  };
}

export async function getMovieRatingSummary(
  movieId: string,
  userId?: string | null
) {
  await connectToDatabase();

  const movie = await MovieModel.findById(movieId)
    .select("ratingSum ratingCount averageRating publicationStatus")
    .lean();
  if (!movie || movie.publicationStatus !== "PUBLISHED") {
    throw new RatingServiceError("Movie not found", 404);
  }

  const [distAgg, userDoc] = await Promise.all([
    RatingModel.aggregate<{ _id: number; count: number }>([
      { $match: { movieId: new mongoose.Types.ObjectId(movieId) } },
      { $group: { _id: "$score", count: { $sum: 1 } } },
    ]),
    userId
      ? RatingModel.findOne({ userId, movieId }).select("score").lean()
      : Promise.resolve(null),
  ]);

  const distribution: Record<number, number> = {};
  for (let i = 1; i <= 10; i++) distribution[i] = 0;
  for (const row of distAgg) {
    if (row._id >= 1 && row._id <= 10) distribution[row._id] = row.count;
  }

  return {
    averageRating: movie.averageRating ?? 0,
    ratingCount: movie.ratingCount ?? 0,
    distribution,
    userRating: userDoc?.score ?? null,
  };
}
