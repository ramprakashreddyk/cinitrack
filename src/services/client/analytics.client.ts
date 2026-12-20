import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";
import type { GlobalReleaseStatus, PublicationStatus } from "@/types";

export interface RecentMovieItem {
  _id: string;
  title: string;
  slug: string;
  posterUrl?: string | null;
  publicationStatus: PublicationStatus;
  globalReleaseStatus: GlobalReleaseStatus;
  primaryReleaseDate?: string;
  runtime?: number;
  originCountryId?: { _id: string; code: string; name: string } | string | null;
  filmIndustryId?: { _id: string; name: string } | string | null;
  createdAt?: string;
}

export interface RecentAuditLogItem {
  _id: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: Record<string, unknown> | null;
  timestamp: string;
  adminId?: {
    _id: string;
    name: string;
    email: string;
    role: string;
  } | string | null;
}

export interface AdminDashboardMetrics {
  movies: {
    total: number;
    published: number;
    draft: number;
    archived: number;
    byReleaseStatus: {
      nowShowing: number;
      upcoming: number;
      released: number;
      planned: number;
      postponed: number;
      cancelled: number;
    };
  };
  users: {
    totalRegistered: number;
    activeRegistered: number;
    totalAll: number;
    activeAll: number;
  };
  directory: {
    totalPeople: number;
    totalCompanies: number;
    activeBanners: number;
  };
  recentMovies: RecentMovieItem[];
  recentReviews: unknown[];
  recentAuditLogs: RecentAuditLogItem[];
}

export const analyticsClient = {
  getMetrics() {
    return apiRequest<AdminDashboardMetrics>(ENDPOINTS.ADMIN.METRICS);
  },
};
