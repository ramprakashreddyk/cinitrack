import { getSessionCookieToken } from "@/lib/auth/session";
import { getAuthenticatedUser } from "@/services/auth.service";
import { apiSuccess, apiError } from "@/lib/api-response";

export const runtime = "nodejs";

export async function GET() {
  const token = await getSessionCookieToken();
  const user = await getAuthenticatedUser(token);

  if (!user) {
    return apiError("Unauthorized", 401);
  }

  return apiSuccess({ user });
}
