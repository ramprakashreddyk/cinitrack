import { NextRequest } from "next/server";
import { z } from "zod";
import { AuthGuardError, handleGuardError, requireAuth } from "@/lib/auth/guards";
import { objectIdSchema } from "@/lib/validations";
import { apiError, apiSuccess, apiValidationError } from "@/lib/api-response";
import {
  toggleWatchlist,
  WatchlistServiceError,
} from "@/services/watchlist.service";

const toggleSchema = z.object({
  movieId: objectIdSchema,
  status: z.enum(["PLAN_TO_WATCH", "WATCHED"]).optional(),
  remove: z.boolean().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const result = await toggleWatchlist(user._id, parsed.data.movieId, {
      status: parsed.data.status,
      remove: parsed.data.remove,
    });
    return apiSuccess(result);
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof WatchlistServiceError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("[Watchlist Toggle API Error]", error);
    return apiError("Failed to update watchlist", 500);
  }
}
