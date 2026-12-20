import { NextRequest } from "next/server";
import { AuthGuardError, handleGuardError, requireAuth } from "@/lib/auth/guards";
import { objectIdSchema } from "@/lib/validations";
import { apiError, apiSuccess } from "@/lib/api-response";
import { checkWatchlistStatus } from "@/services/watchlist.service";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    const movieId = request.nextUrl.searchParams.get("movieId") ?? "";
    const valid = objectIdSchema.safeParse(movieId);
    if (!valid.success) return apiError("Invalid movieId", 400);

    const status = await checkWatchlistStatus(user._id, valid.data);
    return apiSuccess(status);
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    console.error("[Watchlist Check API Error]", error);
    return apiError("Failed to check watchlist", 500);
  }
}
