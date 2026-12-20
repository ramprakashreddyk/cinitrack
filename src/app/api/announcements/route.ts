import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api-response";
import { handleGuardError, requireAdmin } from "@/lib/auth/guards";
import { movieAnnouncementBodySchema } from "@/lib/validations";
import { optionalObjectIdSchema } from "@/lib/validations/common.schema";
import {
  AnnouncementServiceError,
  createAnnouncement,
  listAllAnnouncementsAdmin,
} from "@/services/announcement.service";

const standaloneAnnouncementSchema = movieAnnouncementBodySchema.extend({
  movieId: optionalObjectIdSchema,
});

export async function GET() {
  try {
    await requireAdmin();
    const items = await listAllAnnouncementsAdmin();
    return apiSuccess(items);
  } catch (err) {
    return handleGuardError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const parsed = standaloneAnnouncementSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0]?.message ?? "Invalid announcement payload",
        400
      );
    }
    const { movieId, ...rest } = parsed.data;
    const created = await createAnnouncement(
      movieId ?? null,
      rest,
      String(admin._id)
    );
    return apiSuccess(created, "Announcement created", 201);
  } catch (err) {
    if (err instanceof AnnouncementServiceError) {
      return apiError(err.message, err.statusCode);
    }
    return handleGuardError(err);
  }
}
