import { NextRequest, NextResponse } from "next/server";
import { personSchema, paginationQuerySchema } from "@/lib/validations";
import { requireAdmin, AuthGuardError, handleGuardError } from "@/lib/auth/guards";
import {
  listPeople,
  createPerson,
  PersonServiceError,
  type PersonRoleFilter,
} from "@/services/person.service";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";
import type { PersonProfession } from "@/types";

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
    const profession = (searchParams.get("profession") || undefined) as
      | PersonProfession
      | undefined;
    const countryId = searchParams.get("countryId") || undefined;
    const roleFilter = (searchParams.get("roleFilter") || undefined) as
      | PersonRoleFilter
      | undefined;

    const { items, pagination } = await listPeople({
      page: paging.data.page,
      limit: paging.data.limit,
      all,
      search: paging.data.search,
      profession,
      countryId,
      roleFilter,
    });

    return NextResponse.json({
      success: true,
      data: items,
      pagination,
    });
  } catch {
    return apiError("Failed to fetch people", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON request body", 400);
    }

    const parsed = personSchema.safeParse(body);
    if (!parsed.success) {
      return apiValidationError(parsed.error);
    }

    const created = await createPerson(parsed.data);
    return apiSuccess(created, "Person created successfully", 201);
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof PersonServiceError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to create person", 500);
  }
}
