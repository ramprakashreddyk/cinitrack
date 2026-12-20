import { revalidateTag } from "next/cache";
import { AuthGuardError, handleGuardError } from "@/lib/auth/guards";
import { apiError } from "@/lib/api-response";
import { BannerServiceError } from "@/services/banner.service";

export function bannerErrorResponse(err: unknown, fallback = "Internal server error") {
  if (err instanceof AuthGuardError) return handleGuardError(err);
  if (err instanceof BannerServiceError) {
    return apiError(err.message, err.statusCode);
  }
  console.error("[Banner API Error]", err);
  return apiError(fallback, 500);
}

export function revalidateBannersCache() {
  try {
    revalidateTag("banners", "max");
  } catch {
    // Ignore outside Next.js request context
  }
}
