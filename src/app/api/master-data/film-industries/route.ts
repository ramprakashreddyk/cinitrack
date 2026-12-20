import { NextRequest } from "next/server";
import { filmIndustrySchema } from "@/lib/validations";
import { requireAdmin, AuthGuardError, handleGuardError } from "@/lib/auth/guards";
import {
  listFilmIndustries,
  createFilmIndustry,
  MasterDataError,
} from "@/services/master-data.service";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const countryId = searchParams.get("countryId") || undefined;
    const activeOnly = searchParams.get("activeOnly") === "true";
    const search = searchParams.get("search") || undefined;

    const industries = await listFilmIndustries({
      countryId,
      activeOnly,
      search,
    });
    return apiSuccess(industries);
  } catch {
    return apiError("Failed to fetch film industries", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON request body", 400);
    }

    const parsed = filmIndustrySchema.safeParse(body);
    if (!parsed.success) {
      return apiValidationError(parsed.error);
    }

    const created = await createFilmIndustry(parsed.data);
    return apiSuccess(created, "Film industry created", 201);
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof MasterDataError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to create film industry", 500);
  }
}
