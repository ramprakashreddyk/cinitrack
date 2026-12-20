import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/guards";
import { bannerReorderSchema } from "@/lib/validations";
import { apiError, apiSuccess, apiValidationError } from "@/lib/api-response";
import { reorderBanners } from "@/services/banner.service";
import { bannerErrorResponse, revalidateBannersCache } from "../_errors";

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = bannerReorderSchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const updated = await reorderBanners(parsed.data.orderedIds);
    revalidateBannersCache();
    return apiSuccess(updated, "Banners reordered successfully");
  } catch (err) {
    return bannerErrorResponse(err, "Failed to reorder banners");
  }
}
