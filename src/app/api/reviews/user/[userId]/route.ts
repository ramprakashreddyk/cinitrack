import { NextRequest } from "next/server";
import { AuthGuardError, handleGuardError, requireAuth } from "@/lib/auth/guards";
import { objectIdSchema } from "@/lib/validations";
import { apiError, apiSuccess } from "@/lib/api-response";
import { listUserReviews } from "@/services/review.service";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const actor = await requireAuth();
    const { userId } = await params;
    const validId = objectIdSchema.safeParse(userId);
    if (!validId.success) return apiError("Invalid user ID", 400);

    const isAdmin = actor.role === "ADMIN" || actor.role === "SUPER_ADMIN";
    if (!isAdmin && actor._id !== validId.data) {
      return apiError("Forbidden", 403);
    }

    const reviews = await listUserReviews(validId.data);
    return apiSuccess(reviews);
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    console.error("[User Reviews Error]", error);
    return apiError("Failed to fetch user reviews", 500);
  }
}
