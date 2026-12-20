import { NextRequest } from "next/server";
import { movieSchema, objectIdSchema } from "@/lib/validations";
import { getOptionalUser, requireAdmin } from "@/lib/auth/guards";
import {
  deleteMovie,
  getMovieById,
  updateMovie,
} from "@/services/movie.service";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";
import { movieErrorResponse } from "../_errors";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: Ctx) {
  try {
    const { id } = await context.params;
    if (!objectIdSchema.safeParse(id).success) {
      return apiError("Invalid movie ID format", 400);
    }
    const user = await getOptionalUser();
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    return apiSuccess(await getMovieById(id, isAdmin));
  } catch (error) {
    return movieErrorResponse(error, "Failed to fetch movie");
  }
}

export async function PATCH(request: NextRequest, context: Ctx) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    if (!objectIdSchema.safeParse(id).success) {
      return apiError("Invalid movie ID format", 400);
    }

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    // publicationStatus is changed only via /status
    const parsed = movieSchema
      .omit({ publicationStatus: true })
      .partial()
      .safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    return apiSuccess(await updateMovie(id, parsed.data), "Movie updated successfully");
  } catch (error) {
    return movieErrorResponse(error, "Failed to update movie");
  }
}

export async function DELETE(_request: NextRequest, context: Ctx) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    if (!objectIdSchema.safeParse(id).success) {
      return apiError("Invalid movie ID format", 400);
    }
    return apiSuccess(await deleteMovie(id), "Movie deleted successfully");
  } catch (error) {
    return movieErrorResponse(error, "Failed to delete movie");
  }
}
