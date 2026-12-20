/**
 * Centralized API Endpoints Registry for CineTrack
 *
 * In accordance with rules.md, NO static endpoint strings or API URLs
 * may be written directly inside components, hooks, or services.
 * All network calls must reference this registry.
 */

export const ENDPOINTS = {
  // Authentication & Session
  AUTH: {
    LOGIN: "/api/auth/login",
    REGISTER: "/api/auth/register",
    LOGOUT: "/api/auth/logout",
    SESSION: "/api/auth/session",
    ME: "/api/auth/me",
    CHANGE_PASSWORD: "/api/auth/change-password",
    RESET_PASSWORD: "/api/auth/reset-password",
  },

  // Movie Management & Discovery
  MOVIES: {
    BASE: "/api/movies",
    CATALOG: "/api/movies/catalog",
    COUNTS: "/api/movies/counts",
    BY_ID: (id: string) => `/api/movies/${id}`,
    BY_SLUG: (slug: string) => `/api/movies/slug/${slug}`,
    FEATURED: "/api/movies/featured",
    POPULAR: "/api/movies/popular",
    NOW_SHOWING: "/api/movies/now-showing",
    UPCOMING: "/api/movies/upcoming",
    TRENDING: "/api/movies/trending",
    SIMILAR: (id: string) => `/api/movies/${id}/similar`,
    REVIEWS: (id: string) => `/api/movies/${id}/reviews`,
    STATUS: (id: string) => `/api/movies/${id}/status`,
    RELEASES: (id: string) => `/api/movies/${id}/releases`,
    RELEASE_BY_ID: (id: string, releaseId: string) =>
      `/api/movies/${id}/releases/${releaseId}`,
    CREDITS: (id: string) => `/api/movies/${id}/credits`,
    CREDIT_BY_ID: (id: string, creditId: string) =>
      `/api/movies/${id}/credits/${creditId}`,
    ANNOUNCEMENTS: (id: string) => `/api/movies/${id}/announcements`,
    ANNOUNCEMENT_BY_ID: (id: string, announcementId: string) =>
      `/api/movies/${id}/announcements/${announcementId}`,
  },

  // Cast, Crew & Talent Directory
  PEOPLE: {
    BASE: "/api/people",
    BY_ID: (id: string) => `/api/people/${id}`,
    CREDITS: (id: string) => `/api/people/${id}/credits`,
    DIRECTORY: "/api/people/directory",
    ADMIN_FILMOGRAPHY: (id: string) => `/api/people/${id}/filmography`,
    SEARCH: "/api/people/search",
    COUNTS: "/api/people/counts",
  },

  // Unified Companies (Production & Distribution)
  COMPANIES: {
    BASE: "/api/companies",
    BY_ID: (id: string) => `/api/companies/${id}`,
    SEARCH: "/api/companies/search",
    COUNTS: "/api/companies/counts",
  },
  // Backward compatibility alias
  PRODUCTION_HOUSES: {
    BASE: "/api/companies",
    BY_ID: (id: string) => `/api/companies/${id}`,
    SEARCH: "/api/companies/search",
  },

  // Promotional Banners & Hero Carousels
  BANNERS: {
    BASE: "/api/banners",
    ACTIVE: "/api/banners/active",
    BY_ID: (id: string) => `/api/banners/${id}`,
    REORDER: "/api/banners/reorder",
  },

  // Festival & Special Event Release Buckets
  RELEASE_BUCKETS: {
    BASE: "/api/release-buckets",
    BY_ID: (id: string) => `/api/release-buckets/${id}`,
  },

  // Master Data & Global Taxonomy
  MASTER_DATA: {
    BASE: "/api/master-data",
    BY_ID: (id: string) => `/api/master-data/${id}`,
    GENRES: "/api/master-data?type=GENRE",
    GENRE_BY_ID: (id: string) => `/api/master-data/${id}`,
    COUNTRIES: "/api/master-data/countries",
    COUNTRY_BY_ID: (id: string) => `/api/master-data/countries/${id}`,
    FILM_INDUSTRIES: "/api/master-data/film-industries",
    FILM_INDUSTRY_BY_ID: (id: string) => `/api/master-data/film-industries/${id}`,
    LANGUAGES: "/api/master-data?type=LANGUAGE",
    LANGUAGE_BY_ID: (id: string) => `/api/master-data/${id}`,
    CERTIFICATIONS: "/api/master-data?type=CERTIFICATION",
    CERTIFICATION_BY_ID: (id: string) => `/api/master-data/${id}`,
    PRODUCTION_TYPES: "/api/master-data?type=PRODUCTION_TYPE",
    PRODUCTION_TYPE_BY_ID: (id: string) => `/api/master-data/${id}`,
    ALL: "/api/master-data/all",
  },

  // User Watchlist
  WATCHLIST: {
    BASE: "/api/watchlist",
    CHECK: (movieId: string) => `/api/watchlist/check?movieId=${encodeURIComponent(movieId)}`,
    TOGGLE: "/api/watchlist/toggle",
  },

  // Community Ratings & Reviews
  RATINGS: {
    BASE: "/api/ratings",
    BY_MOVIE: (movieId: string) =>
      `/api/ratings?movieId=${encodeURIComponent(movieId)}`,
  },
  REVIEWS: {
    BASE: "/api/reviews",
    BY_ID: (id: string) => `/api/reviews/${id}`,
    REPORT: (id: string) => `/api/reviews/${id}/report`,
    USER_REVIEWS: (userId: string) => `/api/reviews/user/${userId}`,
  },

  // Admin & Super Admin Controls
  ADMIN: {
    METRICS: "/api/admin/metrics",
    REVIEWS: "/api/admin/reviews",
    REVIEW_MODERATE: (id: string) => `/api/admin/reviews/${id}`,
    USERS: "/api/admin/users",
    USER_BY_ID: (id: string) => `/api/admin/users/${id}`,
    USER_ROLE: (id: string) => `/api/admin/users/${id}/role`,
    USER_STATUS: (id: string) => `/api/admin/users/${id}/status`,
    AUDIT_LOGS: "/api/admin/audit-logs",
  },

  // Movie Announcements (global feed)
  ANNOUNCEMENTS: {
    BASE: "/api/announcements",
    BY_ID: (id: string) => `/api/announcements/${id}`,
    LATEST: "/api/announcements/latest",
  },
} as const;

export type EndpointRegistry = typeof ENDPOINTS;
