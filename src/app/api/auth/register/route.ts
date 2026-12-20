import { registerSchema } from "@/lib/validations";
import { registerUser, AuthServiceError } from "@/services/auth.service";
import { setSessionCookie } from "@/lib/auth/session";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return apiError(
        `Too many registration attempts. Please try again in ${rate.retryAfterSeconds} seconds.`,
        429
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON request body", 400);
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return apiValidationError(parsed.error);
    }

    const { user, token } = await registerUser({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
    });

    await setSessionCookie(token, user.role);

    return apiSuccess({ user }, "Account registered successfully", 201);
  } catch (error) {
    if (error instanceof AuthServiceError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("[API_AUTH_REGISTER_ERROR]", error);
    return apiError("Failed to register account", 500);
  }
}
