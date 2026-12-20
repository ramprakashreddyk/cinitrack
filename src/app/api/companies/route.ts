import { NextRequest, NextResponse } from "next/server";
import { companySchema, paginationQuerySchema } from "@/lib/validations";
import { requireAdmin, AuthGuardError, handleGuardError } from "@/lib/auth/guards";
import {
  listCompanies,
  createCompany,
  CompanyServiceError,
} from "@/services/company.service";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";
import type { CompanyType } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const paging = paginationQuerySchema.safeParse({
      page: searchParams.get("page") ?? 1,
      limit: searchParams.get("limit") ?? 20,
      search: searchParams.get("search") ?? undefined,
    });

    if (!paging.success) {
      return apiValidationError(paging.error);
    }

    const all = searchParams.get("all") === "true";
    const type = (searchParams.get("type") || undefined) as
      | CompanyType
      | undefined;
    const countryId = searchParams.get("countryId") || undefined;
    const activeOnly = searchParams.get("activeOnly") === "true";

    const { items, pagination } = await listCompanies({
      page: paging.data.page,
      limit: paging.data.limit,
      all,
      search: paging.data.search,
      type,
      countryId,
      activeOnly,
    });

    return NextResponse.json({
      success: true,
      data: items,
      pagination,
    });
  } catch {
    return apiError("Failed to fetch companies", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON request body", 400);
    }

    const parsed = companySchema.safeParse(body);
    if (!parsed.success) {
      return apiValidationError(parsed.error);
    }

    const created = await createCompany(parsed.data);
    return apiSuccess(created, "Company created successfully", 201);
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof CompanyServiceError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to create company", 500);
  }
}
