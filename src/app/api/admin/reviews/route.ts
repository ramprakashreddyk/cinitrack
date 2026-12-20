import { NextRequest } from "next/server";
import { AuthGuardError, handleGuardError, requireAdmin } from "@/lib/auth/guards";
import { apiError, apiSuccess } from "@/lib/api-response";
import { listModerationReviews } from "@/services/review.service";
import type { ReviewStatus } from "@/types";

const ALLOWED_STATUSES = new Set<ReviewStatus>([
  "PUBLISHED",
  "FLAGGED",
  "REMOVED",
]);

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const statusParam = request.nextUrl.searchParams.get("status");
    if (statusParam && !ALLOWED_STATUSES.has(statusParam as ReviewStatus)) {
      return apiError("Invalid review status filter", 400);
    }

    const items = await listModerationReviews(
      (statusParam as ReviewStatus) || undefined
    );
    return apiSuccess(items);
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    console.error("[Admin Reviews GET Error]", error);
    return apiError("Failed to fetch reviews for moderation", 500);
  }
}
