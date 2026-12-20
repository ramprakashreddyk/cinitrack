import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { handleGuardError, requireAdmin } from "@/lib/auth/guards";
import { releaseBucketSchema } from "@/lib/validations/movie.schema";
import {
  createReleaseBucket,
  listReleaseBuckets,
  ReleaseBucketServiceError,
} from "@/services/release-bucket.service";

export async function GET(req: NextRequest) {
  try {
    const activeOnly = req.nextUrl.searchParams.get("active") === "true";
    const items = await listReleaseBuckets(activeOnly);
    return apiSuccess(items);
  } catch (err) {
    console.error("[Release Buckets GET Error]", err);
    return apiError("Failed to load release buckets", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = releaseBucketSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0]?.message ?? "Invalid release bucket payload",
        400
      );
    }
    const created = await createReleaseBucket(parsed.data);
    return apiSuccess(created, "Festival bucket created", 201);
  } catch (err) {
    if (err instanceof ReleaseBucketServiceError) {
      return apiError(err.message, err.statusCode);
    }
    return handleGuardError(err);
  }
}
