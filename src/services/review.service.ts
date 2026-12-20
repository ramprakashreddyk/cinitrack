import { connectToDatabase } from "@/lib/db/mongodb";
import { MovieModel, ReviewModel } from "@/lib/db/models";
import { recordAuditLog } from "@/services/audit.service";
import type { ReviewInput } from "@/lib/validations";
import type { PaginationMeta, ReviewStatus } from "@/types";

export class ReviewServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

export async function listMovieReviews(
  movieId: string,
  options: { page?: number; limit?: number } = {}
) {
  await connectToDatabase();

  const movie = await MovieModel.findById(movieId)
    .select("publicationStatus")
    .lean();
  if (!movie || movie.publicationStatus !== "PUBLISHED") {
    throw new ReviewServiceError("Movie not found", 404);
  }

  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(50, Math.max(1, options.limit ?? 20));
  const filter = { movieId, status: "PUBLISHED" as const };

  const [items, total] = await Promise.all([
    ReviewModel.find(filter)
      .populate("userId", "name avatarUrl")
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    ReviewModel.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const pagination: PaginationMeta = {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };

  return { items, pagination };
}

export async function listUserReviews(userId: string) {
  await connectToDatabase();
  return ReviewModel.find({ userId })
    .populate("movieId", "title slug posterUrl primaryReleaseDate")
    .sort({ createdAt: -1, _id: -1 })
    .lean();
}

export async function createReview(userId: string, input: ReviewInput) {
  await connectToDatabase();

  const movie = await MovieModel.findById(input.movieId)
    .select("publicationStatus")
    .lean();
  if (!movie || movie.publicationStatus !== "PUBLISHED") {
    throw new ReviewServiceError("Movie not found", 404);
  }

  const created = await ReviewModel.create({
    userId,
    movieId: input.movieId,
    title: input.title?.trim() || null,
    content: input.content,
    isSpoiler: input.isSpoiler,
    status: "PUBLISHED",
    reportCount: 0,
  });

  return ReviewModel.findById(created._id)
    .populate("userId", "name avatarUrl")
    .lean();
}

export async function updateOwnReview(
  userId: string,
  reviewId: string,
  input: Partial<Pick<ReviewInput, "title" | "content" | "isSpoiler">>
) {
  await connectToDatabase();

  const existing = await ReviewModel.findById(reviewId);
  if (!existing) {
    throw new ReviewServiceError("Review not found", 404);
  }
  if (String(existing.userId) !== userId) {
    throw new ReviewServiceError("You can only edit your own reviews", 403);
  }

  if (input.title !== undefined) existing.title = input.title?.trim() || null;
  if (input.content !== undefined) existing.content = input.content;
  if (input.isSpoiler !== undefined) existing.isSpoiler = input.isSpoiler;

  await existing.save();

  return ReviewModel.findById(existing._id)
    .populate("userId", "name avatarUrl")
    .lean();
}

export async function deleteReview(
  userId: string,
  reviewId: string,
  isAdmin: boolean
) {
  await connectToDatabase();

  const existing = await ReviewModel.findById(reviewId);
  if (!existing) {
    throw new ReviewServiceError("Review not found", 404);
  }
  if (!isAdmin && String(existing.userId) !== userId) {
    throw new ReviewServiceError("You can only delete your own reviews", 403);
  }

  await ReviewModel.findByIdAndDelete(reviewId);
  return { deleted: true as const };
}

export async function reportReview(reviewId: string) {
  await connectToDatabase();

  const existing = await ReviewModel.findById(reviewId);
  if (!existing) {
    throw new ReviewServiceError("Review not found", 404);
  }

  existing.reportCount += 1;
  if (existing.reportCount >= 3 && existing.status === "PUBLISHED") {
    existing.status = "FLAGGED";
  }
  await existing.save();

  return {
    _id: existing._id,
    status: existing.status,
    reportCount: existing.reportCount,
  };
}

export async function listModerationReviews(status?: ReviewStatus) {
  await connectToDatabase();

  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;

  return ReviewModel.find(filter)
    .populate("userId", "name email")
    .populate("movieId", "title slug")
    .sort({ reportCount: -1, createdAt: -1 })
    .lean();
}

export async function moderateReview(
  adminId: string,
  reviewId: string,
  nextStatus: "PUBLISHED" | "REMOVED"
) {
  await connectToDatabase();

  const existing = await ReviewModel.findById(reviewId);
  if (!existing) {
    throw new ReviewServiceError("Review not found", 404);
  }

  const prevStatus = existing.status;
  existing.status = nextStatus;
  if (nextStatus === "PUBLISHED") {
    existing.reportCount = 0;
  }
  await existing.save();

  await recordAuditLog({
    adminId,
    action: "MODERATE",
    entityType: "REVIEW",
    entityId: reviewId,
    details: {
      movieId: String(existing.movieId),
      fromStatus: prevStatus,
      toStatus: nextStatus,
    },
  });

  return ReviewModel.findById(reviewId)
    .populate("userId", "name email")
    .populate("movieId", "title slug")
    .lean();
}
