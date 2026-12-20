import { connectToDatabase } from "@/lib/db/mongodb";
import { MovieModel, WatchlistModel } from "@/lib/db/models";
import type { GlobalReleaseStatus, WatchlistStatus } from "@/types";

export class WatchlistServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

export async function listUserWatchlist(
  userId: string,
  options: { status?: WatchlistStatus; releaseStatus?: GlobalReleaseStatus } = {}
) {
  await connectToDatabase();

  const filter: Record<string, unknown> = { userId };
  if (options.status) filter.status = options.status;

  const items = await WatchlistModel.find(filter)
    .populate({
      path: "movieId",
      select:
        "title slug posterUrl primaryReleaseDate runtime averageRating ratingCount globalReleaseStatus publicationStatus productionType originCountryId filmIndustryId",
      populate: [
        { path: "originCountryId", select: "code name" },
        { path: "filmIndustryId", select: "name" },
      ],
    })
    .sort({ updatedAt: -1 })
    .lean();

  return items.filter((item) => {
    const m = item.movieId as unknown as {
      publicationStatus?: string;
      globalReleaseStatus?: string;
    } | null;
    if (!m || m.publicationStatus !== "PUBLISHED") return false;
    if (
      options.releaseStatus &&
      m.globalReleaseStatus !== options.releaseStatus
    ) {
      return false;
    }
    return true;
  });
}

export async function checkWatchlistStatus(userId: string, movieId: string) {
  await connectToDatabase();
  const item = await WatchlistModel.findOne({ userId, movieId }).lean();
  return {
    inWatchlist: Boolean(item),
    status: item?.status ?? null,
    item: item ?? null,
  };
}

export async function toggleWatchlist(
  userId: string,
  movieId: string,
  options: { status?: WatchlistStatus; remove?: boolean } = {}
) {
  await connectToDatabase();

  const movie = await MovieModel.findById(movieId)
    .select("publicationStatus")
    .lean();
  if (!movie || movie.publicationStatus !== "PUBLISHED") {
    throw new WatchlistServiceError("Movie not found", 404);
  }

  const existing = await WatchlistModel.findOne({ userId, movieId });

  if (existing) {
    if (options.remove || !options.status || options.status === existing.status) {
      await WatchlistModel.findByIdAndDelete(existing._id);
      return { inWatchlist: false, status: null, item: null };
    }
    existing.status = options.status;
    await existing.save();
    return {
      inWatchlist: true,
      status: existing.status,
      item: existing.toObject(),
    };
  }

  if (options.remove) {
    return { inWatchlist: false, status: null, item: null };
  }

  const created = await WatchlistModel.create({
    userId,
    movieId,
    status: options.status ?? "PLAN_TO_WATCH",
  });

  return {
    inWatchlist: true,
    status: created.status,
    item: created.toObject(),
  };
}
