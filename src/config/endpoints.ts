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
  },

  // Cast, Crew & Talent Directory
  PEOPLE: {
    BASE: "/api/people",
    BY_ID: (id: string) => `/api/people/${id}`,
    CREDITS: (id: string) => `/api/people/${id}/credits`,
    SEARCH: "/api/people/search",
  },

  // Unified Companies (Production & Distribution)
  COMPANIES: {
    BASE: "/api/companies",
    BY_ID: (id: string) => `/api/companies/${id}`,
    SEARCH: "/api/companies/search",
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

  // Master Data & Global Taxonomy
  MASTER_DATA: {
    GENRES: "/api/master-data/genres",
    GENRE_BY_ID: (id: string) => `/api/master-data/genres/${id}`,
    COUNTRIES: "/api/master-data/countries",
    COUNTRY_BY_ID: (id: string) => `/api/master-data/countries/${id}`,
    LANGUAGES: "/api/master-data/languages",
    LANGUAGE_BY_ID: (id: string) => `/api/master-data/languages/${id}`,
    CERTIFICATIONS: "/api/master-data/certifications",
    CERTIFICATION_BY_ID: (id: string) => `/api/master-data/certifications/${id}`,
    PRODUCTION_TYPES: "/api/master-data/production-types",
    PRODUCTION_TYPE_BY_ID: (id: string) => `/api/master-data/production-types/${id}`,
    ALL: "/api/master-data/all",
  },

  // User Watchlist
  WATCHLIST: {
    BASE: "/api/watchlist",
    CHECK: (movieId: string) => `/api/watchlist/check?movieId=${encodeURIComponent(movieId)}`,
    TOGGLE: "/api/watchlist/toggle",
  },

  // Community Ratings & Reviews
  REVIEWS: {
    BASE: "/api/reviews",
    BY_ID: (id: string) => `/api/reviews/${id}`,
    USER_REVIEWS: (userId: string) => `/api/reviews/user/${userId}`,
  },

  // Admin & Super Admin Controls
  ADMIN: {
    METRICS: "/api/admin/metrics",
    USERS: "/api/admin/users",
    USER_BY_ID: (id: string) => `/api/admin/users/${id}`,
    USER_ROLE: (id: string) => `/api/admin/users/${id}/role`,
    USER_STATUS: (id: string) => `/api/admin/users/${id}/status`,
    AUDIT_LOGS: "/api/admin/audit-logs",
  },
} as const;

export type EndpointRegistry = typeof ENDPOINTS;
