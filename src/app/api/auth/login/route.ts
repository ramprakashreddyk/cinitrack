import { loginSchema } from "@/lib/validations";
import { loginUser, AuthServiceError } from "@/services/auth.service";
import { setSessionCookie } from "@/lib/auth/session";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`login:${ip}`, 15, 15 * 60 * 1000);
    if (!rate.allowed) {
      return apiError(
        `Too many login attempts. Please try again in ${rate.retryAfterSeconds} seconds.`,
        429
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON request body", 400);
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return apiValidationError(parsed.error);
    }

    const { user, token } = await loginUser({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    await setSessionCookie(token, user.role);

    return apiSuccess({ user }, "Logged in successfully", 200);
  } catch (error) {
    if (error instanceof AuthServiceError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("[API_AUTH_LOGIN_ERROR]", error);
    return apiError("Failed to authenticate", 500);
  }
}
