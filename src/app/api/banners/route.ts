import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/guards";
import { bannerSchema } from "@/lib/validations";
import { apiError, apiSuccess, apiValidationError } from "@/lib/api-response";
import { createBanner, listBannersAdmin } from "@/services/banner.service";
import { bannerErrorResponse, revalidateBannersCache } from "./_errors";

export async function GET() {
  try {
    await requireAdmin();

    const banners = await listBannersAdmin();
    return apiSuccess(banners);
  } catch (err) {
    return bannerErrorResponse(err, "Failed to fetch banners");
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = bannerSchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const created = await createBanner(parsed.data);
    revalidateBannersCache();
    return apiSuccess(created, "Banner created successfully", 201);
  } catch (err) {
    return bannerErrorResponse(err, "Failed to create banner");
  }
}
