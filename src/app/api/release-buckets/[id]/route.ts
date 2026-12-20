import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { handleGuardError, requireAdmin } from "@/lib/auth/guards";
import { releaseBucketSchema } from "@/lib/validations/movie.schema";
import {
  deleteReleaseBucket,
  ReleaseBucketServiceError,
  updateReleaseBucket,
} from "@/services/release-bucket.service";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await req.json();
    const parsed = releaseBucketSchema.partial().safeParse(body);
    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0]?.message ?? "Invalid release bucket payload",
        400
      );
    }
    const updated = await updateReleaseBucket(id, parsed.data);
    return apiSuccess(updated, "Festival bucket updated");
  } catch (err) {
    if (err instanceof ReleaseBucketServiceError) {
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
    const res = await deleteReleaseBucket(id);
    return apiSuccess(res, "Festival bucket deleted");
  } catch (err) {
    if (err instanceof ReleaseBucketServiceError) {
      return apiError(err.message, err.statusCode);
    }
    return handleGuardError(err);
  }
}
