import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/guards";
import { bannerSchema, objectIdSchema } from "@/lib/validations";
import { apiError, apiSuccess, apiValidationError } from "@/lib/api-response";
import {
  deleteBanner,
  getBannerById,
  updateBanner,
} from "@/services/banner.service";
import { bannerErrorResponse, revalidateBannersCache } from "../_errors";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();

    const { id } = await params;
    const validId = objectIdSchema.safeParse(id);
    if (!validId.success) return apiError("Invalid banner ID", 400);

    const banner = await getBannerById(validId.data);
    return apiSuccess(banner);
  } catch (err) {
    return bannerErrorResponse(err, "Failed to fetch banner");
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();

    const { id } = await params;
    const validId = objectIdSchema.safeParse(id);
    if (!validId.success) return apiError("Invalid banner ID", 400);

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = bannerSchema.partial().safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const updated = await updateBanner(validId.data, parsed.data);
    revalidateBannersCache();
    return apiSuccess(updated, "Banner updated successfully");
  } catch (err) {
    return bannerErrorResponse(err, "Failed to update banner");
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();

    const { id } = await params;
    const validId = objectIdSchema.safeParse(id);
    if (!validId.success) return apiError("Invalid banner ID", 400);

    const result = await deleteBanner(validId.data);
    revalidateBannersCache();
    return apiSuccess(result, "Banner deleted successfully");
  } catch (err) {
    return bannerErrorResponse(err, "Failed to delete banner");
  }
}
