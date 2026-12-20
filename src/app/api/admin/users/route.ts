import { NextRequest, NextResponse } from "next/server";
import {
  AuthGuardError,
  handleGuardError,
  requireSuperAdmin,
} from "@/lib/auth/guards";
import { paginationQuerySchema } from "@/lib/validations";
import { apiError, apiValidationError } from "@/lib/api-response";
import { listUsersAdmin } from "@/services/user-admin.service";
import type { UserRole, UserStatus } from "@/types";

const ALLOWED_ROLES = new Set<UserRole>(["SUPER_ADMIN", "ADMIN", "USER"]);
const ALLOWED_STATUSES = new Set<UserStatus>(["ACTIVE", "SUSPENDED"]);

export async function GET(request: NextRequest) {
  try {
    await requireSuperAdmin();

    const { searchParams } = request.nextUrl;
    const paging = paginationQuerySchema.safeParse({
      page: searchParams.get("page") ?? 1,
      limit: searchParams.get("limit") ?? 25,
      search: searchParams.get("search") ?? undefined,
    });
    if (!paging.success) return apiValidationError(paging.error);

    const roleParam = searchParams.get("role");
    if (roleParam && !ALLOWED_ROLES.has(roleParam as UserRole)) {
      return apiError("Invalid role filter", 400);
    }

    const statusParam = searchParams.get("status");
    if (statusParam && !ALLOWED_STATUSES.has(statusParam as UserStatus)) {
      return apiError("Invalid status filter", 400);
    }

    const { items, pagination } = await listUsersAdmin({
      page: paging.data.page,
      limit: paging.data.limit,
      all: searchParams.get("all") === "true",
      search: paging.data.search,
      role: (roleParam as UserRole) || undefined,
      status: (statusParam as UserStatus) || undefined,
    });

    return NextResponse.json({ success: true, data: items, pagination });
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    console.error("[Admin Users API Error]", error);
    return apiError("Failed to fetch users", 500);
  }
}
