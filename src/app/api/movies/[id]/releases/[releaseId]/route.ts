import { NextRequest } from "next/server";
import { movieReleaseBodySchema, objectIdSchema } from "@/lib/validations";
import { requireAdmin } from "@/lib/auth/guards";
import { deleteRelease, updateRelease } from "@/services/movie-release.service";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";
import { movieErrorResponse } from "../../../_errors";

type Ctx = { params: Promise<{ id: string; releaseId: string }> };

export async function PATCH(request: NextRequest, context: Ctx) {
  try {
    await requireAdmin();
    const { id, releaseId } = await context.params;
    if (
      !objectIdSchema.safeParse(id).success ||
      !objectIdSchema.safeParse(releaseId).success
    ) {
      return apiError("Invalid ID format", 400);
    }

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = movieReleaseBodySchema.partial().safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const updated = await updateRelease(id, releaseId, parsed.data);
    return apiSuccess(updated, "Release updated successfully");
  } catch (error) {
    return movieErrorResponse(error, "Failed to update release");
  }
}

export async function DELETE(_request: NextRequest, context: Ctx) {
  try {
    await requireAdmin();
    const { id, releaseId } = await context.params;
    if (
      !objectIdSchema.safeParse(id).success ||
      !objectIdSchema.safeParse(releaseId).success
    ) {
      return apiError("Invalid ID format", 400);
    }
    return apiSuccess(await deleteRelease(id, releaseId), "Release deleted successfully");
  } catch (error) {
    return movieErrorResponse(error, "Failed to delete release");
  }
}
