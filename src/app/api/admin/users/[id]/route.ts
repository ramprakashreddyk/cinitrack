import { NextRequest } from "next/server";
import {
  AuthGuardError,
  handleGuardError,
  requireSuperAdmin,
} from "@/lib/auth/guards";
import { objectIdSchema } from "@/lib/validations";
import { apiError, apiSuccess } from "@/lib/api-response";
import {
  getUserByIdAdmin,
  UserAdminServiceError,
} from "@/services/user-admin.service";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSuperAdmin();

    const { id } = await params;
    const validId = objectIdSchema.safeParse(id);
    if (!validId.success) return apiError("Invalid user ID", 400);

    const user = await getUserByIdAdmin(validId.data);
    return apiSuccess(user);
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof UserAdminServiceError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("[Admin User Detail API Error]", error);
    return apiError("Failed to fetch user", 500);
  }
}
