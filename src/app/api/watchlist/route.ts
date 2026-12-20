import { NextRequest } from "next/server";
import { AuthGuardError, handleGuardError, requireAuth } from "@/lib/auth/guards";
import { apiError, apiSuccess } from "@/lib/api-response";
import { listUserWatchlist } from "@/services/watchlist.service";
import type { GlobalReleaseStatus, WatchlistStatus } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    const { searchParams } = request.nextUrl;

    const statusParam = searchParams.get("status") as WatchlistStatus | null;
    const relParam = searchParams.get(
      "releaseStatus"
    ) as GlobalReleaseStatus | null;

    const items = await listUserWatchlist(user._id, {
      status:
        statusParam === "PLAN_TO_WATCH" || statusParam === "WATCHED"
          ? statusParam
          : undefined,
      releaseStatus: relParam || undefined,
    });

    return apiSuccess(items);
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    console.error("[Watchlist API Error]", error);
    return apiError("Failed to fetch watchlist", 500);
  }
}
