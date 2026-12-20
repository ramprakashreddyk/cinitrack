import { NextRequest } from "next/server";
import {
  AuthGuardError,
  getOptionalUser,
  handleGuardError,
  requireAuth,
} from "@/lib/auth/guards";
import { objectIdSchema, ratingSchema } from "@/lib/validations";
import { apiError, apiSuccess, apiValidationError } from "@/lib/api-response";
import {
  deleteRating,
  getMovieRatingSummary,
  RatingServiceError,
  upsertRating,
} from "@/services/rating.service";

export async function GET(request: NextRequest) {
  try {
    const movieId = request.nextUrl.searchParams.get("movieId") ?? "";
    const valid = objectIdSchema.safeParse(movieId);
    if (!valid.success) return apiError("Invalid movieId", 400);

    const user = await getOptionalUser();
    const summary = await getMovieRatingSummary(valid.data, user?._id);
    return apiSuccess(summary);
  } catch (error) {
    if (error instanceof RatingServiceError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("[Ratings GET Error]", error);
    return apiError("Failed to fetch ratings", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = ratingSchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const result = await upsertRating(
      user._id,
      parsed.data.movieId,
      parsed.data.score
    );
    return apiSuccess(result, "Rating saved");
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof RatingServiceError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("[Ratings POST Error]", error);
    return apiError("Failed to save rating", 500);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await requireAuth();
    const movieId = request.nextUrl.searchParams.get("movieId") ?? "";
    const valid = objectIdSchema.safeParse(movieId);
    if (!valid.success) return apiError("Invalid movieId", 400);

    const result = await deleteRating(user._id, valid.data);
    return apiSuccess(result, "Rating removed");
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof RatingServiceError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("[Ratings DELETE Error]", error);
    return apiError("Failed to remove rating", 500);
  }
}
