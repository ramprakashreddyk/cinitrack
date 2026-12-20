import { connectToDatabase } from "@/lib/db/mongodb";
import {
  MovieAnnouncementModel,
  MovieCreditModel,
  MovieModel,
} from "@/lib/db/models";
import type { MovieAnnouncementBodyInput } from "@/lib/validations";

export class AnnouncementServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

const POPULATE = [
  {
    path: "movieId",
    select: "title slug posterUrl globalReleaseStatus originalLanguage filmIndustryId",
    populate: { path: "filmIndustryId", select: "name" },
  },
  { path: "createdBy", select: "name email" },
] as const;

// ─── Admin queries ────────────────────────────────────────────────────────────

/** All announcements across the platform (admin — includes standalone & drafts). */
export async function listAllAnnouncementsAdmin() {
  await connectToDatabase();
  return MovieAnnouncementModel.find()
    .sort({ publishedAt: -1, createdAt: -1 })
    .populate(POPULATE[0])
    .populate(POPULATE[1].path, POPULATE[1].select)
    .lean();
}

/** All announcements for a specific movie (admin — includes unpublished). */
export async function listAnnouncementsForMovieAdmin(movieId: string) {
  await connectToDatabase();
  if (!(await MovieModel.exists({ _id: movieId }))) {
    throw new AnnouncementServiceError("Movie not found", 404);
  }
  return MovieAnnouncementModel.find({ movieId })
    .sort({ publishedAt: -1, createdAt: -1 })
    .lean();
}

/** Latest N published announcements across all movies — homepage feed. */
export async function listLatestAnnouncementsPublic(limit = 6) {
  await connectToDatabase();
  const items = await MovieAnnouncementModel.find({ isPublished: true })
    .sort({ publishedAt: -1, createdAt: -1 })
    .limit(limit)
    .populate(POPULATE[0])
    .populate(POPULATE[1].path, POPULATE[1].select)
    .lean();

  const movieIds: string[] = items
    .map((item) =>
      item.movieId && typeof item.movieId === "object"
        ? String((item.movieId as { _id?: unknown })._id ?? "")
        : String(item.movieId ?? "")
    )
    .filter(Boolean);

  if (movieIds.length === 0) return items;

  const directors = await MovieCreditModel.find({
    movieId: { $in: movieIds },
    department: "DIRECTING",
  })
    .sort({ billingOrder: 1 })
    .populate("personId", "name profileImageUrl")
    .lean();

  const directorMap = new Map<
    string,
    { _id: string; name: string; profileImageUrl?: string | null }
  >();
  for (const c of directors) {
    const mKey = String(c.movieId);
    if (directorMap.has(mKey)) continue;
    const p = c.personId as {
      _id?: unknown;
      name?: string;
      profileImageUrl?: string | null;
    } | null;
    if (p?.name) {
      directorMap.set(mKey, {
        _id: String(p._id),
        name: p.name,
        profileImageUrl: p.profileImageUrl ?? null,
      });
    }
  }

  return items.map((item) => {
    const mId =
      item.movieId && typeof item.movieId === "object"
        ? String((item.movieId as { _id?: unknown })._id ?? "")
        : String(item.movieId ?? "");
    return {
      ...item,
      director: directorMap.get(mId) ?? null,
    };
  });
}

/** Published announcements for a single movie (public movie detail page). */
export async function listAnnouncementsForMoviePublic(movieId: string) {
  await connectToDatabase();
  return MovieAnnouncementModel.find({ movieId, isPublished: true })
    .sort({ publishedAt: -1, createdAt: -1 })
    .lean();
}

export async function getAnnouncementById(announcementId: string) {
  await connectToDatabase();
  const item = await MovieAnnouncementModel.findById(announcementId).lean();
  if (!item) throw new AnnouncementServiceError("Announcement not found", 404);
  return item;
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export async function createAnnouncement(
  movieId: string | null | undefined,
  input: MovieAnnouncementBodyInput,
  createdByUserId: string
) {
  await connectToDatabase();
  if (movieId && !(await MovieModel.exists({ _id: movieId }))) {
    throw new AnnouncementServiceError("Movie not found", 404);
  }

  const publishedAt =
    input.isPublished
      ? (input.publishedAt ?? new Date())
      : (input.publishedAt ?? null);

  const created = await MovieAnnouncementModel.create({
    movieId: movieId || null,
    type: input.type ?? "GENERAL",
    headline: input.headline.trim(),
    body: input.body?.trim() || null,
    imageUrl: input.imageUrl ?? null,
    externalLink: input.externalLink ?? null,
    isPublished: input.isPublished ?? false,
    publishedAt,
    createdBy: createdByUserId,
  });

  return getAnnouncementById(created._id.toString());
}

export async function updateAnnouncement(
  announcementId: string,
  input: Partial<MovieAnnouncementBodyInput> & { movieId?: string | null }
) {
  await connectToDatabase();
  const item = await MovieAnnouncementModel.findById(announcementId);
  if (!item) throw new AnnouncementServiceError("Announcement not found", 404);

  if (input.movieId !== undefined) {
    if (input.movieId && !(await MovieModel.exists({ _id: input.movieId }))) {
      throw new AnnouncementServiceError("Movie not found", 404);
    }
    item.movieId = (input.movieId || null) as unknown as typeof item.movieId;
  }
  if (input.type !== undefined) item.type = input.type;
  if (input.headline !== undefined) item.headline = input.headline.trim();
  if (input.body !== undefined) item.body = input.body?.trim() || null;
  if (input.imageUrl !== undefined) item.imageUrl = input.imageUrl ?? null;
  if (input.externalLink !== undefined) item.externalLink = input.externalLink ?? null;

  if (input.isPublished !== undefined) {
    // Auto-set publishedAt when first publishing
    if (input.isPublished && !item.isPublished) {
      item.publishedAt = input.publishedAt ?? new Date();
    }
    item.isPublished = input.isPublished;
  }
  if (input.publishedAt !== undefined) item.publishedAt = input.publishedAt ?? null;

  await item.save();
  return getAnnouncementById(announcementId);
}

export async function deleteAnnouncement(announcementId: string) {
  await connectToDatabase();
  const result = await MovieAnnouncementModel.deleteOne({ _id: announcementId });
  if (result.deletedCount === 0) {
    throw new AnnouncementServiceError("Announcement not found", 404);
  }
  return { deletedId: announcementId };
}
