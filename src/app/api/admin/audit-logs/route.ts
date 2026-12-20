import { NextRequest, NextResponse } from "next/server";
import {
  AuthGuardError,
  handleGuardError,
  requireSuperAdmin,
} from "@/lib/auth/guards";
import { paginationQuerySchema } from "@/lib/validations";
import { apiError, apiValidationError } from "@/lib/api-response";
import { listAuditLogs } from "@/services/audit.service";
import type { AuditAction } from "@/types";

const ALLOWED_ACTIONS = new Set<AuditAction>([
  "CREATE",
  "UPDATE",
  "DELETE",
  "PUBLISH",
  "UNPUBLISH",
  "ARCHIVE",
  "RESTORE",
  "ROLE_CHANGE",
  "STATUS_CHANGE",
  "MODERATE",
]);

/**
 * Append-only audit logs: only GET is exposed, guarded exclusively by requireSuperAdmin().
 */
export async function GET(request: NextRequest) {
  try {
    await requireSuperAdmin();

    const { searchParams } = request.nextUrl;
    const paging = paginationQuerySchema.safeParse({
      page: searchParams.get("page") ?? 1,
      limit: searchParams.get("limit") ?? 25,
    });
    if (!paging.success) return apiValidationError(paging.error);

    const actionParam = searchParams.get("action");
    if (actionParam && !ALLOWED_ACTIONS.has(actionParam as AuditAction)) {
      return apiError("Invalid audit action filter", 400);
    }

    const { items, pagination } = await listAuditLogs({
      page: paging.data.page,
      limit: paging.data.limit,
      all: searchParams.get("all") === "true",
      action: (actionParam as AuditAction) || undefined,
      entityType: searchParams.get("entityType") ?? undefined,
    });

    return NextResponse.json({ success: true, data: items, pagination });
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    console.error("[Audit Logs API Error]", error);
    return apiError("Failed to fetch audit logs", 500);
  }
}
