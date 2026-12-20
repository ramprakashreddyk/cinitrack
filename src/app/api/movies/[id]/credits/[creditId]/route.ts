import { NextRequest } from "next/server";
import { movieCreditBodySchema, objectIdSchema } from "@/lib/validations";
import { requireAdmin } from "@/lib/auth/guards";
import {
  removeMovieCredit,
  updateMovieCredit,
} from "@/services/movie-credit.service";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";
import { movieErrorResponse } from "../../../_errors";

type Ctx = { params: Promise<{ id: string; creditId: string }> };

export async function PATCH(request: NextRequest, context: Ctx) {
  try {
    await requireAdmin();
    const { id, creditId } = await context.params;
    if (
      !objectIdSchema.safeParse(id).success ||
      !objectIdSchema.safeParse(creditId).success
    ) {
      return apiError("Invalid ID format", 400);
    }

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = movieCreditBodySchema.partial().safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const updated = await updateMovieCredit(id, creditId, parsed.data);
    return apiSuccess(updated, "Movie credit updated successfully");
  } catch (error) {
    return movieErrorResponse(error, "Failed to update movie credit");
  }
}

export async function DELETE(_request: NextRequest, context: Ctx) {
  try {
    await requireAdmin();
    const { id, creditId } = await context.params;
    if (
      !objectIdSchema.safeParse(id).success ||
      !objectIdSchema.safeParse(creditId).success
    ) {
      return apiError("Invalid ID format", 400);
    }

    const result = await removeMovieCredit(id, creditId);
    return apiSuccess(result, "Movie credit removed successfully");
  } catch (error) {
    return movieErrorResponse(error, "Failed to remove movie credit");
  }
}
