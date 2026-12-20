import { getSessionCookieToken } from "@/lib/auth/session";
import { getAuthenticatedUser } from "@/services/auth.service";
import { connectToDatabase } from "@/lib/db/mongodb";
import { UserModel } from "@/lib/db/models";
import { apiError } from "@/lib/api-response";
import type { SafeUser, UserRole } from "@/types";

export class AuthGuardError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

/**
 * Authoritative authentication check for Route Handlers & Server Actions.
 * Verifies JWT signature, live DB account status (ACTIVE), and tokenVersion.
 */
export async function requireAuth(): Promise<SafeUser> {
  const token = await getSessionCookieToken();
  const user = await getAuthenticatedUser(token);

  if (!user) {
    throw new AuthGuardError("Authentication required", 401);
  }

  return user;
}

/**
 * Non-throwing variant: returns the verified user, or null for guests /
 * invalid sessions. Use for endpoints that serve both public and admin callers.
 */
export async function getOptionalUser(): Promise<SafeUser | null> {
  const token = await getSessionCookieToken();
  if (!token) return null;
  return getAuthenticatedUser(token);
}

/**
 * Role-based authorization check for Route Handlers & Server Actions.
 */
export async function requireRole(
  allowedRoles: UserRole[]
): Promise<SafeUser> {
  const user = await requireAuth();

  if (!allowedRoles.includes(user.role)) {
    throw new AuthGuardError(
      "Insufficient permissions to perform this action",
      403
    );
  }

  return user;
}

/**
 * Requires ADMIN or SUPER_ADMIN role.
 */
export async function requireAdmin(): Promise<SafeUser> {
  return requireRole(["ADMIN", "SUPER_ADMIN"]);
}

/**
 * Requires SUPER_ADMIN role.
 */
export async function requireSuperAdmin(): Promise<SafeUser> {
  return requireRole(["SUPER_ADMIN"]);
}

/**
 * Safeguard preventing accidental removal, suspension, or demotion
 * of the last active SUPER_ADMIN in the platform.
 */
export async function assertNotLastSuperAdmin(
  targetUserId: string
): Promise<void> {
  await connectToDatabase();

  const targetUser = await UserModel.findById(targetUserId).lean();
  if (!targetUser) {
    throw new AuthGuardError("Target user not found", 404);
  }

  if (targetUser.role === "SUPER_ADMIN" && targetUser.status === "ACTIVE") {
    const activeSuperAdminCount = await UserModel.countDocuments({
      role: "SUPER_ADMIN",
      status: "ACTIVE",
    });

    if (activeSuperAdminCount <= 1) {
      throw new AuthGuardError(
        "Operation denied: Cannot demote or suspend the last active Super Admin",
        400
      );
    }
  }
}

/**
 * Converts AuthGuardError into a standardized ApiResponse NextResponse.
 */
export function handleGuardError(error: unknown) {
  if (error instanceof AuthGuardError) {
    return apiError(error.message, error.statusCode);
  }
  return apiError("Internal server error", 500);
}
