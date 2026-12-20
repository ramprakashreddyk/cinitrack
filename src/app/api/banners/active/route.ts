import { apiSuccess } from "@/lib/api-response";
import { listActiveBanners } from "@/services/banner.service";
import { bannerErrorResponse } from "../_errors";

export async function GET() {
  try {
    const banners = await listActiveBanners();
    return apiSuccess(banners);
  } catch (err) {
    return bannerErrorResponse(err);
  }
}
