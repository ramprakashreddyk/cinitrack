import { NextRequest, NextResponse } from "next/server";
import { AuthGuardError, handleGuardError, requireAuth } from "@/lib/auth/guards";
import {
  objectIdSchema,
  paginationQuerySchema,
  reviewSchema,
} from "@/lib/validations";
import { apiError, apiSuccess, apiValidationError } from "@/lib/api-response";
import {
  createReview,
  listMovieReviews,
  ReviewServiceError,
} from "@/services/review.service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const movieId = searchParams.get("movieId") ?? "";
    const validId = objectIdSchema.safeParse(movieId);
    if (!validId.success) return apiError("Invalid movieId", 400);

    const paging = paginationQuerySchema.safeParse({
      page: searchParams.get("page") ?? 1,
      limit: searchParams.get("limit") ?? 20,
    });
    if (!paging.success) return apiValidationError(paging.error);

    const { items, pagination } = await listMovieReviews(validId.data, {
      page: paging.data.page,
      limit: paging.data.limit,
    });
    return NextResponse.json({ success: true, data: items, pagination });
  } catch (error) {
    if (error instanceof ReviewServiceError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("[Reviews GET Error]", error);
    return apiError("Failed to fetch reviews", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const created = await createReview(user._id, parsed.data);
    return apiSuccess(created, "Review submitted", 201);
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof ReviewServiceError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("[Reviews POST Error]", error);
    return apiError("Failed to submit review", 500);
  }
}
