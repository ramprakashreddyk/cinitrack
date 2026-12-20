import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";
import type { MovieAnnouncementBodyInput } from "@/lib/validations";
import type { AnnouncementType } from "@/types";

export interface AnnouncementMovieRef {
  _id: string;
  title: string;
  slug: string;
  posterUrl?: string | null;
  globalReleaseStatus?: string;
  originalLanguage?: string | null;
  filmIndustryId?: { _id: string; name: string } | string | null;
}

export interface AnnouncementRecord {
  _id: string;
  movieId?: string | AnnouncementMovieRef | null;
  type: AnnouncementType;
  headline: string;
  body?: string | null;
  imageUrl?: string | null;
  externalLink?: string | null;
  isPublished: boolean;
  publishedAt?: string | null;
  director?: {
    _id: string;
    name: string;
    profileImageUrl?: string | null;
  } | null;
  createdBy?: { _id: string; name: string; email: string } | null;
  createdAt: string;
  updatedAt: string;
}

export const announcementClient = {
  /** Latest published announcements for the homepage feed. */
  getLatest(limit = 6) {
    return apiRequest<AnnouncementRecord[]>(
      `${ENDPOINTS.ANNOUNCEMENTS.LATEST}?limit=${limit}`
    );
  },

  /** All announcements for a movie (admin: published + unpublished). */
  listForMovie(movieId: string) {
    return apiRequest<AnnouncementRecord[]>(
      ENDPOINTS.MOVIES.ANNOUNCEMENTS(movieId)
    );
  },

  create(movieId: string, payload: MovieAnnouncementBodyInput) {
    return apiRequest<AnnouncementRecord>(
      ENDPOINTS.MOVIES.ANNOUNCEMENTS(movieId),
      { method: "POST", body: payload }
    );
  },

  update(movieId: string, announcementId: string, payload: Partial<MovieAnnouncementBodyInput>) {
    return apiRequest<AnnouncementRecord>(
      ENDPOINTS.MOVIES.ANNOUNCEMENT_BY_ID(movieId, announcementId),
      { method: "PATCH", body: payload }
    );
  },

  remove(movieId: string, announcementId: string) {
    return apiRequest<{ deletedId: string }>(
      ENDPOINTS.MOVIES.ANNOUNCEMENT_BY_ID(movieId, announcementId),
      { method: "DELETE" }
    );
  },

  /** Admin: list all standalone & movie-linked announcements. */
  listAllAdmin() {
    return apiRequest<AnnouncementRecord[]>(ENDPOINTS.ANNOUNCEMENTS.BASE);
  },

  /** Admin: create a standalone (or optionally movie-linked) announcement. */
  createStandalone(
    payload: MovieAnnouncementBodyInput & { movieId?: string | null }
  ) {
    return apiRequest<AnnouncementRecord>(ENDPOINTS.ANNOUNCEMENTS.BASE, {
      method: "POST",
      body: payload,
    });
  },

  updateStandalone(
    announcementId: string,
    payload: Partial<MovieAnnouncementBodyInput> & { movieId?: string | null }
  ) {
    return apiRequest<AnnouncementRecord>(
      ENDPOINTS.ANNOUNCEMENTS.BY_ID(announcementId),
      { method: "PATCH", body: payload }
    );
  },

  removeStandalone(announcementId: string) {
    return apiRequest<{ deletedId: string }>(
      ENDPOINTS.ANNOUNCEMENTS.BY_ID(announcementId),
      { method: "DELETE" }
    );
  },
};
