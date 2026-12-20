import { NextRequest } from "next/server";
import { objectIdSchema, movieAnnouncementBodySchema } from "@/lib/validations";
import { getOptionalUser, requireAdmin } from "@/lib/auth/guards";
import {
  listAnnouncementsForMovieAdmin,
  listAnnouncementsForMoviePublic,
  createAnnouncement,
} from "@/services/announcement.service";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";
import { AnnouncementServiceError } from "@/services/announcement.service";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: Ctx) {
  try {
    const { id } = await context.params;
    if (!objectIdSchema.safeParse(id).success) {
      return apiError("Invalid movie ID format", 400);
    }
    const user = await getOptionalUser();
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const items = isAdmin
      ? await listAnnouncementsForMovieAdmin(id)
      : await listAnnouncementsForMoviePublic(id);
    return apiSuccess(items);
  } catch (error) {
    if (error instanceof AnnouncementServiceError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to fetch announcements", 500);
  }
}

export async function POST(request: NextRequest, context: Ctx) {
  try {
    const session = await requireAdmin();
    const { id } = await context.params;
    if (!objectIdSchema.safeParse(id).success) {
      return apiError("Invalid movie ID format", 400);
    }

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = movieAnnouncementBodySchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const created = await createAnnouncement(id, parsed.data, session._id.toString());
    return apiSuccess(created, "Announcement created successfully", 201);
  } catch (error) {
    if (error instanceof AnnouncementServiceError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to create announcement", 500);
  }
}
