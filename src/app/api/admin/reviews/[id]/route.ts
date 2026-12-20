import { NextRequest } from "next/server";
import { z } from "zod";
import { AuthGuardError, handleGuardError, requireAdmin } from "@/lib/auth/guards";
import { objectIdSchema } from "@/lib/validations";
import { apiError, apiSuccess, apiValidationError } from "@/lib/api-response";
import { moderateReview, ReviewServiceError } from "@/services/review.service";

const moderateSchema = z.object({
  status: z.enum(["PUBLISHED", "REMOVED"]),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const validId = objectIdSchema.safeParse(id);
    if (!validId.success) return apiError("Invalid review ID", 400);

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = moderateSchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const updated = await moderateReview(admin._id, validId.data, parsed.data.status);
    return apiSuccess(updated, "Review moderated");
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof ReviewServiceError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("[Admin Review Moderate Error]", error);
    return apiError("Failed to moderate review", 500);
  }
}
