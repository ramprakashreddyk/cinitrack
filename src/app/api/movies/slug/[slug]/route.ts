import { NextRequest } from "next/server";
import { getOptionalUser } from "@/lib/auth/guards";
import { apiError, apiSuccess } from "@/lib/api-response";
import {
  getMovieDetailsBySlug,
  MovieDetailsServiceError,
} from "@/services/movie-details.service";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const user = await getOptionalUser();
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    const details = await getMovieDetailsBySlug(slug, isAdmin);
    return apiSuccess(details);
  } catch (error) {
    if (error instanceof MovieDetailsServiceError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("[Movie Details API Error]", error);
    return apiError("Failed to fetch movie details", 500);
  }
}
