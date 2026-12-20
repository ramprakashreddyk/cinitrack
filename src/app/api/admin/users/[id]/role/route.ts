import { NextRequest } from "next/server";
import {
  AuthGuardError,
  handleGuardError,
  requireSuperAdmin,
} from "@/lib/auth/guards";
import { objectIdSchema, userRoleUpdateSchema } from "@/lib/validations";
import { apiError, apiSuccess, apiValidationError } from "@/lib/api-response";
import {
  updateUserRoleAdmin,
  UserAdminServiceError,
} from "@/services/user-admin.service";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireSuperAdmin();

    const { id } = await params;
    const validId = objectIdSchema.safeParse(id);
    if (!validId.success) return apiError("Invalid user ID", 400);

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = userRoleUpdateSchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const updated = await updateUserRoleAdmin(
      validId.data,
      parsed.data.role,
      actor._id
    );
    return apiSuccess(updated, "User role updated successfully");
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof UserAdminServiceError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("[Admin User Role API Error]", error);
    return apiError("Failed to update user role", 500);
  }
}
