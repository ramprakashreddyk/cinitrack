import { NextRequest } from "next/server";
import { objectIdSchema, movieAnnouncementBodySchema } from "@/lib/validations";
import { requireAdmin } from "@/lib/auth/guards";
import {
  updateAnnouncement,
  deleteAnnouncement,
  AnnouncementServiceError,
} from "@/services/announcement.service";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";

type Ctx = { params: Promise<{ id: string; announcementId: string }> };

export async function PATCH(request: NextRequest, context: Ctx) {
  try {
    await requireAdmin();
    const { announcementId } = await context.params;
    if (!objectIdSchema.safeParse(announcementId).success) {
      return apiError("Invalid announcement ID format", 400);
    }

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = movieAnnouncementBodySchema.partial().safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const updated = await updateAnnouncement(announcementId, parsed.data);
    return apiSuccess(updated, "Announcement updated successfully");
  } catch (error) {
    if (error instanceof AnnouncementServiceError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to update announcement", 500);
  }
}

export async function DELETE(_request: NextRequest, context: Ctx) {
  try {
    await requireAdmin();
    const { announcementId } = await context.params;
    if (!objectIdSchema.safeParse(announcementId).success) {
      return apiError("Invalid announcement ID format", 400);
    }
    const result = await deleteAnnouncement(announcementId);
    return apiSuccess(result, "Announcement deleted successfully");
  } catch (error) {
    if (error instanceof AnnouncementServiceError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to delete announcement", 500);
  }
}
