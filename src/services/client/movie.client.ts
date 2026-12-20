import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";
import type {
  MovieCreditBodyInput,
  MovieInput,
  MovieReleaseInput,
} from "@/lib/validations";

export type MovieReleaseBodyInput = Omit<MovieReleaseInput, "movieId">;
import type {
  BoxOfficeVerdict,
  GlobalReleaseStatus,
  MovieDepartment,
  MovieReleaseStatus,
  PaginationMeta,
  ProductionType,
  PublicationStatus,
  ReleaseType,
} from "@/types";

export interface MovieListResult {
  items: MovieRecord[];
  pagination: PaginationMeta;
}

export interface KeyCreditRef {
  _id: string;
  name: string;
  profileImageUrl?: string | null;
}

export interface PopulatedCountryRef {
  _id: string;
  code: string;
  name: string;
}

export interface PopulatedNamedRef {
  _id: string;
  name: string;
}

export interface PopulatedCompanyRef {
  _id: string;
  name: string;
  logoUrl?: string | null;
}

export interface PopulatedPersonRef {
  _id: string;
  name: string;
  originalName?: string | null;
  profileImageUrl?: string | null;
  professions?: string[];
  countryId?: PopulatedCountryRef | string;
}

export interface MovieRecord {
  _id: string;
  title: string;
  slug: string;
  originalTitle?: string | null;
  tagline?: string | null;
  shortDescription?: string | null;
  synopsis: string;
  runtime: number;
  originCountryId: string | PopulatedCountryRef;
  filmIndustryId?: string | PopulatedNamedRef | null;
  originalLanguage: string;
  availableLanguages: string[];
  genreIds: (string | PopulatedNamedRef)[];
  productionCompanyIds: (string | PopulatedCompanyRef)[];
  productionType: ProductionType;
  posterUrl?: string | null;
  bannerUrl?: string | null;
  galleryUrls: string[];
  trailerUrl?: string | null;
  teaserUrl?: string | null;
  primaryReleaseDate: string;
  globalReleaseStatus: GlobalReleaseStatus;
  publicationStatus: PublicationStatus;
  festivalBucketId?: string | null;
  budget?: number | null;
  grossCollection?: number | null;
  currency?: string | null;
  boxOfficeVerdict?: BoxOfficeVerdict | null;
  director?: KeyCreditRef | null;
  directors?: KeyCreditRef[];
  leadActor?: KeyCreditRef | null;
  cast?: KeyCreditRef[];
  seoTitle?: string | null;
  seoDescription?: string | null;
  ratingSum?: number;
  ratingCount?: number;
  averageRating?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface MovieReleaseRecord {
  _id: string;
  movieId: string;
  countryId: string | PopulatedCountryRef;
  releaseType: ReleaseType;
  releaseDate?: string | null;
  releaseDatePrecision?: string;
  expectedReleaseWindow?: string | null;
  effectiveStatus?: string;
  releaseStatus: MovieReleaseStatus;
  certification?: string | null;
  distributorId?: string | PopulatedCompanyRef | null;
  streamingPlatform?: string | null;
  notes?: string | null;
  createdAt?: string;
}

export interface MovieCreditRecord {
  _id: string;
  movieId: string;
  personId: string | PopulatedPersonRef;
  department: MovieDepartment;
  role: string;
  characterName?: string | null;
  billingOrder: number;
  isLead: boolean;
  createdAt?: string;
}

export const movieClient = {
  listAll() {
    return apiRequest<MovieRecord[]>(`${ENDPOINTS.MOVIES.BASE}?all=true`);
  },

  async listPaged(params: {
    page?: number;
    limit?: number;
    search?: string;
    publicationStatus?: PublicationStatus;
    globalReleaseStatus?: GlobalReleaseStatus;
    filmIndustryId?: string;
  }): Promise<MovieListResult> {
    const sp = new URLSearchParams();
    sp.set("page", String(params.page ?? 1));
    sp.set("limit", String(params.limit ?? 20));
    if (params.search?.trim()) sp.set("search", params.search.trim());
    if (params.publicationStatus) {
      sp.set("publicationStatus", params.publicationStatus);
    }
    if (params.globalReleaseStatus) {
      sp.set("globalReleaseStatus", params.globalReleaseStatus);
    }
    if (params.filmIndustryId && params.filmIndustryId !== "ALL") {
      sp.set("filmIndustryId", params.filmIndustryId);
    }

    const res = await fetch(`${ENDPOINTS.MOVIES.BASE}?${sp.toString()}`, {
      credentials: "include",
    });
    const parsed = await res.json();
    if (!res.ok || !parsed.success) {
      throw new Error(parsed.error || "Failed to load movies");
    }
    return {
      items: parsed.data as MovieRecord[],
      pagination: parsed.pagination as PaginationMeta,
    };
  },

  getStatusCounts() {
    return apiRequest<Record<"ALL" | PublicationStatus, number>>(
      ENDPOINTS.MOVIES.COUNTS
    );
  },

  getById(id: string) {
    return apiRequest<MovieRecord>(ENDPOINTS.MOVIES.BY_ID(id));
  },

  create(payload: MovieInput) {
    return apiRequest<MovieRecord>(ENDPOINTS.MOVIES.BASE, {
      method: "POST",
      body: payload,
    });
  },

  update(id: string, payload: Partial<Omit<MovieInput, "publicationStatus">>) {
    return apiRequest<MovieRecord>(ENDPOINTS.MOVIES.BY_ID(id), {
      method: "PATCH",
      body: payload,
    });
  },

  updateStatus(id: string, publicationStatus: PublicationStatus) {
    return apiRequest<MovieRecord>(ENDPOINTS.MOVIES.STATUS(id), {
      method: "PATCH",
      body: { publicationStatus },
    });
  },

  remove(id: string) {
    return apiRequest<{ deleted: true }>(ENDPOINTS.MOVIES.BY_ID(id), {
      method: "DELETE",
    });
  },

  listReleases(movieId: string) {
    return apiRequest<MovieReleaseRecord[]>(ENDPOINTS.MOVIES.RELEASES(movieId));
  },

  addRelease(movieId: string, payload: MovieReleaseBodyInput) {
    return apiRequest<MovieReleaseRecord>(ENDPOINTS.MOVIES.RELEASES(movieId), {
      method: "POST",
      body: payload,
    });
  },

  updateRelease(
    movieId: string,
    releaseId: string,
    payload: Partial<MovieReleaseBodyInput>
  ) {
    return apiRequest<MovieReleaseRecord>(
      ENDPOINTS.MOVIES.RELEASE_BY_ID(movieId, releaseId),
      {
        method: "PATCH",
        body: payload,
      }
    );
  },

  removeRelease(movieId: string, releaseId: string) {
    return apiRequest<{ deleted: true }>(
      ENDPOINTS.MOVIES.RELEASE_BY_ID(movieId, releaseId),
      {
        method: "DELETE",
      }
    );
  },

  listCredits(movieId: string) {
    return apiRequest<MovieCreditRecord[]>(ENDPOINTS.MOVIES.CREDITS(movieId));
  },

  replaceCredits(movieId: string, credits: MovieCreditBodyInput[]) {
    return apiRequest<MovieCreditRecord[]>(ENDPOINTS.MOVIES.CREDITS(movieId), {
      method: "PUT",
      body: { credits },
    });
  },
};
