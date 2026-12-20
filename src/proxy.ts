import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";
import { ROUTES } from "@/config/routes";

const PROTECTED_USER_PREFIXES = [ROUTES.PUBLIC.WATCHLIST, ROUTES.PUBLIC.ACCOUNT];
const AUTH_PAGES = [
  ROUTES.AUTH.LOGIN,
  ROUTES.AUTH.REGISTER,
  ROUTES.AUTH.FORGOT_PASSWORD,
];

/**
 * Next.js 16 Proxy Convention
 *
 * Performs preliminary route-level redirects only.
 * Authoritative authentication, account status, and role verification
 * are enforced inside every protected Server Action and Route Handler via guards.ts.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  const isAdminRoute = pathname.startsWith(ROUTES.ADMIN.DASHBOARD);
  const isProtectedUserRoute = PROTECTED_USER_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );
  const isAuthPage = AUTH_PAGES.some((route) => pathname.startsWith(route));

  // Redirect unauthenticated visitors away from protected pages
  if ((isAdminRoute || isProtectedUserRoute) && !session) {
    const loginUrl = new URL(
      ROUTES.AUTH.LOGIN_WITH_RETURN(pathname),
      request.url
    );
    return NextResponse.redirect(loginUrl);
  }

  // Redirect standard USER accounts away from /admin pages
  if (
    isAdminRoute &&
    session &&
    session.role !== "ADMIN" &&
    session.role !== "SUPER_ADMIN"
  ) {
    return NextResponse.redirect(new URL(ROUTES.PUBLIC.HOME, request.url));
  }

  // Redirect already-authenticated users away from login/register pages
  if (isAuthPage && session && session.status === "ACTIVE") {
    const destination =
      session.role === "ADMIN" || session.role === "SUPER_ADMIN"
        ? ROUTES.ADMIN.MASTER_DATA
        : ROUTES.PUBLIC.HOME;
    return NextResponse.redirect(new URL(destination, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/watchlist/:path*",
    "/account/:path*",
    "/login",
    "/register",
    "/forgot-password",
  ],
};
