import { NextRequest } from "next/server";
import {
  batchMovieCreditsSchema,
  movieCreditBodySchema,
  objectIdSchema,
} from "@/lib/validations";
import { getOptionalUser, requireAdmin } from "@/lib/auth/guards";
import {
  addMovieCredit,
  batchReplaceMovieCredits,
  listMovieCredits,
} from "@/services/movie-credit.service";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";
import { movieErrorResponse } from "../../_errors";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: Ctx) {
  try {
    const { id } = await context.params;
    if (!objectIdSchema.safeParse(id).success) {
      return apiError("Invalid movie ID format", 400);
    }

    const user = await getOptionalUser();
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    const credits = await listMovieCredits(id, isAdmin);
    return apiSuccess(credits);
  } catch (error) {
    return movieErrorResponse(error, "Failed to fetch movie credits");
  }
}

export async function POST(request: NextRequest, context: Ctx) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    if (!objectIdSchema.safeParse(id).success) {
      return apiError("Invalid movie ID format", 400);
    }

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = movieCreditBodySchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const created = await addMovieCredit(id, parsed.data);
    return apiSuccess(created, "Movie credit added successfully", 201);
  } catch (error) {
    return movieErrorResponse(error, "Failed to add movie credit");
  }
}

export async function PUT(request: NextRequest, context: Ctx) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    if (!objectIdSchema.safeParse(id).success) {
      return apiError("Invalid movie ID format", 400);
    }

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = batchMovieCreditsSchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const updatedList = await batchReplaceMovieCredits(id, parsed.data.credits);
    return apiSuccess(updatedList, "Movie credits updated successfully");
  } catch (error) {
    return movieErrorResponse(error, "Failed to update movie credits");
  }
}
