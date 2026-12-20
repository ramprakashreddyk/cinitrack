import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";
import type {
  MovieCreditRecord,
  MovieRecord,
  MovieReleaseRecord,
} from "@/services/client/movie.client";

export interface MovieDetailsPayload {
  movie: MovieRecord;
  credits: MovieCreditRecord[];
  releases: MovieReleaseRecord[];
  similarMovies: MovieRecord[];
}

export const movieDetailsClient = {
  getBySlug(slug: string) {
    return apiRequest<MovieDetailsPayload>(ENDPOINTS.MOVIES.BY_SLUG(slug));
  },
};
