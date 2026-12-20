/**
 * Centralized Frontend Route Registry for CineTrack
 *
 * All <Link href>, router.push(), redirect(), and proxy route checks
 * must reference ROUTES instead of hardcoded path strings.
 */

export const ROUTES = {
  PUBLIC: {
    HOME: "/",
    MOVIES: "/movies",
    MOVIES_NOW_SHOWING: "/movies?status=now-showing",
    MOVIES_UPCOMING: "/movies?status=upcoming",
    MOVIE_DETAILS: (slug: string) => `/movies/${slug}`,
    PEOPLE: "/people",
    PERSON_PROFILE: (id: string) => `/people/${id}`,
    WATCHLIST: "/watchlist",
    ACCOUNT: "/account",
  },
  AUTH: {
    LOGIN: "/login",
    LOGIN_WITH_RETURN: (returnUrl: string) =>
      `/login?returnUrl=${encodeURIComponent(returnUrl)}`,
    REGISTER: "/register",
    FORGOT_PASSWORD: "/forgot-password",
  },
  ADMIN: {
    DASHBOARD: "/admin",
    MOVIES: "/admin/movies",
    MOVIE_NEW: "/admin/movies/new",
    MOVIE_EDIT: (id: string) => `/admin/movies/${id}/edit`,
    MOVIE_PREVIEW: (id: string) => `/admin/movies/${id}/preview`,
    PEOPLE: "/admin/people",
    COMPANIES: "/admin/companies",
    BANNERS: "/admin/banners",
    ANNOUNCEMENTS: "/admin/announcements",
    BOX_OFFICE: "/admin/box-office",
    MASTER_DATA: "/admin/master-data",
    REVIEWS: "/admin/reviews",
    USERS: "/admin/users",
    AUDIT_LOGS: "/admin/audit-logs",
  },
} as const;

export type RouteRegistry = typeof ROUTES;
