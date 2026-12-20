import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";
import type { PersonRecord } from "@/services/client/person.client";
import type { BoxOfficeVerdict, MovieDepartment, PaginationMeta } from "@/types";

export interface PersonCreditMovie {
  _id: string;
  title: string;
  slug: string;
  posterUrl?: string | null;
  primaryReleaseDate?: string;
  runtime?: number;
  averageRating?: number;
  ratingCount?: number;
  publicationStatus?: string;
  globalReleaseStatus?: string;
  budget?: number | null;
  grossCollection?: number | null;
  currency?: string | null;
  boxOfficeVerdict?: BoxOfficeVerdict | null;
  originCountryId?: { _id: string; code: string; name: string } | null;
  filmIndustryId?: { _id: string; name: string } | null;
}

export interface PersonFilmographyItem {
  _id: string;
  department: MovieDepartment;
  role: string;
  characterName?: string | null;
  isLead: boolean;
  movie: PersonCreditMovie;
}

export interface PersonVerdictStats {
  BLOCKBUSTER: number;
  SUPER_HIT: number;
  HIT: number;
  AVERAGE: number;
  FLOP: number;
  UNRATED: number;
  successRate: number | null;
  hitStreak: number;
}

export interface PersonCollaborator {
  _id: string;
  name: string;
  professions: string[];
  filmCount: number;
}

export interface PersonFilmographyPayload {
  person: PersonRecord;
  credits: PersonFilmographyItem[];
  grouped: {
    acting: PersonFilmographyItem[];
    directing: PersonFilmographyItem[];
    music: PersonFilmographyItem[];
    writing: PersonFilmographyItem[];
    production: PersonFilmographyItem[];
    crew: PersonFilmographyItem[];
  };
  stats: {
    totalCredits: number;
    totalMovies: number;
    industries: string[];
  };
  verdictStats: PersonVerdictStats;
  collaborators: PersonCollaborator[];
}

export interface PeopleDirectoryItem extends PersonRecord {
  filmCount: number;
  verdicts: {
    BLOCKBUSTER: number;
    SUPER_HIT: number;
    HIT: number;
    AVERAGE: number;
    FLOP: number;
  };
}

export interface PeopleDirectoryResult {
  items: PeopleDirectoryItem[];
  pagination: PaginationMeta;
}

export interface AdminPersonFilmographyCredit {
  _id: string;
  department: MovieDepartment;
  role: string;
  characterName?: string | null;
  isLead: boolean;
  movieId: PersonCreditMovie;
}

export interface AddFilmographyPayload {
  mode: "LINK_EXISTING" | "QUICK_CREATE";
  movieId?: string;
  department: MovieDepartment;
  role: string;
  characterName?: string | null;
  isLead?: boolean;
  title?: string;
  primaryReleaseDate?: string | null;
  originCountryId?: string;
  filmIndustryId?: string | null;
  originalLanguage?: string;
  genreIds?: string[];
  runtime?: number;
  synopsis?: string;
  currency?: string;
  budget?: number | null;
  grossCollection?: number | null;
  boxOfficeVerdict?: BoxOfficeVerdict | null;
}

export const personDetailsClient = {
  getFilmography(id: string) {
    return apiRequest<PersonFilmographyPayload>(ENDPOINTS.PEOPLE.CREDITS(id));
  },

  getDirectory(params?: {
    roleFilter?: "ALL" | "DIRECTORS" | "ACTORS" | "MUSIC";
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const sp = new URLSearchParams();
    if (params?.roleFilter && params.roleFilter !== "ALL") {
      sp.set("roleFilter", params.roleFilter);
    }
    if (params?.search?.trim()) sp.set("search", params.search.trim());
    if (params?.page) sp.set("page", String(params.page));
    if (params?.limit) sp.set("limit", String(params.limit));
    const qs = sp.toString();
    return apiRequest<PeopleDirectoryResult>(
      `${ENDPOINTS.PEOPLE.DIRECTORY}${qs ? `?${qs}` : ""}`
    );
  },

  getAdminFilmography(id: string) {
    return apiRequest<{
      person: PersonRecord;
      credits: AdminPersonFilmographyCredit[];
    }>(ENDPOINTS.PEOPLE.ADMIN_FILMOGRAPHY(id));
  },

  addFilmographyEntry(id: string, payload: AddFilmographyPayload) {
    return apiRequest<unknown>(ENDPOINTS.PEOPLE.ADMIN_FILMOGRAPHY(id), {
      method: "POST",
      body: payload,
    });
  },
};
