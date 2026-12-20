import { NextRequest } from "next/server";
import { AuthGuardError, handleGuardError, requireAuth } from "@/lib/auth/guards";
import { objectIdSchema, reviewSchema } from "@/lib/validations";
import { apiError, apiSuccess, apiValidationError } from "@/lib/api-response";
import {
  deleteReview,
  ReviewServiceError,
  updateOwnReview,
} from "@/services/review.service";

const updateReviewSchema = reviewSchema
  .omit({ movieId: true })
  .partial();

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const validId = objectIdSchema.safeParse(id);
    if (!validId.success) return apiError("Invalid review ID", 400);

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = updateReviewSchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const updated = await updateOwnReview(user._id, validId.data, parsed.data);
    return apiSuccess(updated, "Review updated");
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof ReviewServiceError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("[Review PATCH Error]", error);
    return apiError("Failed to update review", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const validId = objectIdSchema.safeParse(id);
    if (!validId.success) return apiError("Invalid review ID", 400);

    const isAdmin = user.role === "ADMIN" || user.role === "SUPER_ADMIN";
    const result = await deleteReview(user._id, validId.data, isAdmin);
    return apiSuccess(result, "Review deleted");
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof ReviewServiceError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("[Review DELETE Error]", error);
    return apiError("Failed to delete review", 500);
  }
}
