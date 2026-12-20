import { NextRequest } from "next/server";
import { filmIndustrySchema, objectIdSchema } from "@/lib/validations";
import { requireAdmin, AuthGuardError, handleGuardError } from "@/lib/auth/guards";
import {
  updateFilmIndustry,
  deleteFilmIndustry,
  MasterDataError,
} from "@/services/master-data.service";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const idCheck = objectIdSchema.safeParse(id);
    if (!idCheck.success) {
      return apiError("Invalid ID format", 400);
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON request body", 400);
    }

    const parsed = filmIndustrySchema.partial().safeParse(body);
    if (!parsed.success) {
      return apiValidationError(parsed.error);
    }

    const updated = await updateFilmIndustry(id, parsed.data);
    return apiSuccess(updated, "Film industry updated");
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof MasterDataError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to update film industry", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const idCheck = objectIdSchema.safeParse(id);
    if (!idCheck.success) {
      return apiError("Invalid ID format", 400);
    }

    const result = await deleteFilmIndustry(id);
    return apiSuccess(result, "Film industry deleted");
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof MasterDataError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to delete film industry", 500);
  }
}
