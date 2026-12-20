import { connectToDatabase } from "@/lib/db/mongodb";
import { BannerModel, MovieModel } from "@/lib/db/models";
import type { BannerInput } from "@/lib/validations";

export class BannerServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

const POPULATE_MOVIE = {
  path: "movieId",
  select:
    "title slug posterUrl bannerUrl runtime primaryReleaseDate publicationStatus",
} as const;

function assertDateWindow(
  startDate?: Date | null,
  endDate?: Date | null
) {
  if (startDate && endDate && startDate.getTime() > endDate.getTime()) {
    throw new BannerServiceError(
      "End date must be on or after start date",
      400
    );
  }
}

async function assertMovieExists(movieId?: string | null) {
  if (!movieId) return;
  const exists = await MovieModel.exists({ _id: movieId });
  if (!exists) {
    throw new BannerServiceError("Referenced movie does not exist", 404);
  }
}

/**
 * Lists all banners for Admin management, ordered by displayOrder ascending.
 */
export async function listBannersAdmin() {
  await connectToDatabase();
  return BannerModel.find()
    .populate(POPULATE_MOVIE.path, POPULATE_MOVIE.select)
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
}

/**
 * Lists only active banners whose scheduling window includes `now`.
 * Banners with null startDate/endDate are treated as open-ended on that side.
 */
export async function listActiveBanners(now: Date = new Date()) {
  await connectToDatabase();
  return BannerModel.find({
    isActive: true,
    $and: [
      { $or: [{ startDate: null }, { startDate: { $lte: now } }] },
      { $or: [{ endDate: null }, { endDate: { $gte: now } }] },
    ],
  })
    .populate(POPULATE_MOVIE.path, POPULATE_MOVIE.select)
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
}

export async function getBannerById(id: string) {
  await connectToDatabase();
  const banner = await BannerModel.findById(id)
    .populate(POPULATE_MOVIE.path, POPULATE_MOVIE.select)
    .lean();
  if (!banner) {
    throw new BannerServiceError("Banner not found", 404);
  }
  return banner;
}

export async function createBanner(input: BannerInput) {
  await connectToDatabase();
  assertDateWindow(input.startDate ?? null, input.endDate ?? null);
  await assertMovieExists(input.movieId ?? null);

  const created = await BannerModel.create({
    title: input.title,
    subtitle: input.subtitle?.trim() || null,
    desktopImageUrl: input.desktopImageUrl,
    mobileImageUrl: input.mobileImageUrl ?? null,
    movieId: input.movieId ?? null,
    ctaLabel: input.ctaLabel?.trim() || null,
    ctaLink: input.ctaLink ?? null,
    displayOrder: input.displayOrder,
    isActive: input.isActive,
    startDate: input.startDate ?? null,
    endDate: input.endDate ?? null,
  });

  return BannerModel.findById(created._id)
    .populate(POPULATE_MOVIE.path, POPULATE_MOVIE.select)
    .lean();
}

export async function updateBanner(
  id: string,
  input: Partial<BannerInput>
) {
  await connectToDatabase();
  const existing = await BannerModel.findById(id);
  if (!existing) {
    throw new BannerServiceError("Banner not found", 404);
  }

  const nextStart =
    input.startDate !== undefined ? input.startDate : existing.startDate;
  const nextEnd =
    input.endDate !== undefined ? input.endDate : existing.endDate;
  assertDateWindow(nextStart ?? null, nextEnd ?? null);

  if (input.movieId !== undefined) {
    await assertMovieExists(input.movieId ?? null);
  }

  const updateFields: Record<string, unknown> = {};
  if (input.title !== undefined) updateFields.title = input.title;
  if (input.subtitle !== undefined) {
    updateFields.subtitle = input.subtitle?.trim() || null;
  }
  if (input.desktopImageUrl !== undefined) {
    updateFields.desktopImageUrl = input.desktopImageUrl;
  }
  if (input.mobileImageUrl !== undefined) {
    updateFields.mobileImageUrl = input.mobileImageUrl ?? null;
  }
  if (input.movieId !== undefined) {
    updateFields.movieId = input.movieId ?? null;
  }
  if (input.ctaLabel !== undefined) {
    updateFields.ctaLabel = input.ctaLabel?.trim() || null;
  }
  if (input.ctaLink !== undefined) {
    updateFields.ctaLink = input.ctaLink ?? null;
  }
  if (input.displayOrder !== undefined) {
    updateFields.displayOrder = input.displayOrder;
  }
  if (input.isActive !== undefined) {
    updateFields.isActive = input.isActive;
  }
  if (input.startDate !== undefined) {
    updateFields.startDate = input.startDate ?? null;
  }
  if (input.endDate !== undefined) {
    updateFields.endDate = input.endDate ?? null;
  }

  const updated = await BannerModel.findByIdAndUpdate(
    id,
    { $set: updateFields },
    { new: true, runValidators: true }
  )
    .populate(POPULATE_MOVIE.path, POPULATE_MOVIE.select)
    .lean();

  if (!updated) {
    throw new BannerServiceError("Banner not found", 404);
  }
  return updated;
}

export async function deleteBanner(id: string) {
  await connectToDatabase();
  const deleted = await BannerModel.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new BannerServiceError("Banner not found", 404);
  }
  return { deleted: true as const };
}

export async function reorderBanners(orderedIds: string[]) {
  await connectToDatabase();

  const uniqueIds = Array.from(new Set(orderedIds));
  const foundCount = await BannerModel.countDocuments({
    _id: { $in: uniqueIds },
  });
  if (foundCount !== uniqueIds.length) {
    throw new BannerServiceError(
      "One or more banner IDs do not exist",
      404
    );
  }

  const ops = uniqueIds.map((id, index) => ({
    updateOne: {
      filter: { _id: id },
      update: { $set: { displayOrder: index } },
    },
  }));

  await BannerModel.bulkWrite(ops);
  return listBannersAdmin();
}
