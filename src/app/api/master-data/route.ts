import { NextRequest } from "next/server";
import { masterDataSchema } from "@/lib/validations";
import { requireAdmin, AuthGuardError, handleGuardError } from "@/lib/auth/guards";
import {
  listMasterData,
  createMasterData,
  MasterDataError,
} from "@/services/master-data.service";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";
import type { MasterDataType } from "@/types";

const VALID_TYPES: MasterDataType[] = [
  "GENRE",
  "LANGUAGE",
  "CERTIFICATION",
  "PRODUCTION_TYPE",
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const typeParam = searchParams.get("type") as MasterDataType | null;
    const countryId = searchParams.get("countryId") || undefined;
    const activeOnly = searchParams.get("activeOnly") === "true";
    const search = searchParams.get("search") || undefined;

    if (typeParam && !VALID_TYPES.includes(typeParam)) {
      return apiError("Invalid master data type", 400);
    }

    const items = await listMasterData({
      type: typeParam || undefined,
      countryId,
      activeOnly,
      search,
    });

    return apiSuccess(items);
  } catch {
    return apiError("Failed to fetch master data", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON request body", 400);
    }

    const parsed = masterDataSchema.safeParse(body);
    if (!parsed.success) {
      return apiValidationError(parsed.error);
    }

    const created = await createMasterData(parsed.data);
    return apiSuccess(created, "Master data item created", 201);
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof MasterDataError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to create master data item", 500);
  }
}
