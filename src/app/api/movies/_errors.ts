import { AuthGuardError, handleGuardError } from "@/lib/auth/guards";
import { apiError } from "@/lib/api-response";
import { MovieServiceError } from "@/services/movie.service";
import { MovieReleaseServiceError } from "@/services/movie-release.service";
import { MovieCreditServiceError } from "@/services/movie-credit.service";

/** Maps known service / guard errors to the unified API envelope. */
export function movieErrorResponse(error: unknown, fallback: string) {
  if (error instanceof AuthGuardError) return handleGuardError(error);
  if (
    error instanceof MovieServiceError ||
    error instanceof MovieReleaseServiceError ||
    error instanceof MovieCreditServiceError
  ) {
    return apiError(error.message, error.statusCode);
  }
  return apiError(fallback, 500);
}
