import { changePasswordSchema } from "@/lib/validations";
import { getSessionCookieToken, setSessionCookie } from "@/lib/auth/session";
import {
  getAuthenticatedUser,
  changeUserPassword,
  AuthServiceError,
} from "@/services/auth.service";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const currentToken = await getSessionCookieToken();
    const currentUser = await getAuthenticatedUser(currentToken);
    if (!currentUser) {
      return apiError("Unauthorized", 401);
    }

    const rate = checkRateLimit(
      `change-password:${currentUser._id}`,
      5,
      15 * 60 * 1000
    );
    if (!rate.allowed) {
      return apiError(
        `Too many password change attempts. Please try again in ${rate.retryAfterSeconds} seconds.`,
        429
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON request body", 400);
    }

    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return apiValidationError(parsed.error);
    }

    const { user, token } = await changeUserPassword({
      userId: currentUser._id,
      currentPassword: parsed.data.currentPassword,
      newPassword: parsed.data.newPassword,
    });

    await setSessionCookie(token, user.role);

    return apiSuccess(
      { user },
      "Password updated and all prior sessions invalidated",
      200
    );
  } catch (error) {
    if (error instanceof AuthServiceError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to update password", 500);
  }
}
