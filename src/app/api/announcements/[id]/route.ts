import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { handleGuardError, requireAdmin } from "@/lib/auth/guards";
import { movieAnnouncementBodySchema } from "@/lib/validations";
import { optionalObjectIdSchema } from "@/lib/validations/common.schema";
import {
  AnnouncementServiceError,
  deleteAnnouncement,
  updateAnnouncement,
} from "@/services/announcement.service";

const standalonePatchSchema = movieAnnouncementBodySchema
  .extend({
    movieId: optionalObjectIdSchema,
  })
  .partial();

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await req.json();
    const parsed = standalonePatchSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0]?.message ?? "Invalid announcement payload",
        400
      );
    }
    const updated = await updateAnnouncement(id, parsed.data);
    return apiSuccess(updated, "Announcement updated");
  } catch (err) {
    if (err instanceof AnnouncementServiceError) {
      return apiError(err.message, err.statusCode);
    }
    return handleGuardError(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const res = await deleteAnnouncement(id);
    return apiSuccess(res, "Announcement deleted");
  } catch (err) {
    if (err instanceof AnnouncementServiceError) {
      return apiError(err.message, err.statusCode);
    }
    return handleGuardError(err);
  }
}
