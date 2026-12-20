import { NextRequest } from "next/server";
import {
  objectIdSchema,
  publicationStatusUpdateSchema,
} from "@/lib/validations";
import { requireAdmin } from "@/lib/auth/guards";
import { updatePublicationStatus } from "@/services/movie.service";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";
import { movieErrorResponse } from "../../_errors";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    if (!objectIdSchema.safeParse(id).success) {
      return apiError("Invalid movie ID format", 400);
    }

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = publicationStatusUpdateSchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const updated = await updatePublicationStatus(id, parsed.data.publicationStatus);
    return apiSuccess(updated, "Publication status updated");
  } catch (error) {
    return movieErrorResponse(error, "Failed to update publication status");
  }
}
