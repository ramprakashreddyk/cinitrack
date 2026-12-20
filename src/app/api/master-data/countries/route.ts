import { NextRequest } from "next/server";
import { countrySchema } from "@/lib/validations";
import { requireAdmin, AuthGuardError, handleGuardError } from "@/lib/auth/guards";
import {
  listCountries,
  createCountry,
  MasterDataError,
} from "@/services/master-data.service";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const activeOnly = searchParams.get("activeOnly") === "true";
    const search = searchParams.get("search") || undefined;

    const countries = await listCountries({ activeOnly, search });
    return apiSuccess(countries);
  } catch {
    return apiError("Failed to fetch countries", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON request body", 400);
    }

    const parsed = countrySchema.safeParse(body);
    if (!parsed.success) {
      return apiValidationError(parsed.error);
    }

    const created = await createCountry(parsed.data);
    return apiSuccess(created, "Country created", 201);
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof MasterDataError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to create country", 500);
  }
}
