import { NextRequest } from "next/server";
import { AuthGuardError, handleGuardError, requireAuth } from "@/lib/auth/guards";
import { objectIdSchema } from "@/lib/validations";
import { apiError, apiSuccess } from "@/lib/api-response";
import { reportReview, ReviewServiceError } from "@/services/review.service";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;
    const validId = objectIdSchema.safeParse(id);
    if (!validId.success) return apiError("Invalid review ID", 400);

    const result = await reportReview(validId.data);
    return apiSuccess(result, "Review reported");
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof ReviewServiceError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("[Review Report Error]", error);
    return apiError("Failed to report review", 500);
  }
}
