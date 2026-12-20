import { NextRequest } from "next/server";
import { movieReleaseBodySchema, objectIdSchema } from "@/lib/validations";
import { getOptionalUser, requireAdmin } from "@/lib/auth/guards";
import { createRelease, listReleases } from "@/services/movie-release.service";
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
    return apiSuccess(await listReleases(id, isAdmin));
  } catch (error) {
    return movieErrorResponse(error, "Failed to fetch releases");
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

    const parsed = movieReleaseBodySchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const created = await createRelease(id, parsed.data);
    return apiSuccess(created, "Release created successfully", 201);
  } catch (error) {
    return movieErrorResponse(error, "Failed to create release");
  }
}
