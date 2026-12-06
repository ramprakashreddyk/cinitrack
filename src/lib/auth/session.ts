import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { SessionPayload, UserRole } from "@/types";

export const SESSION_COOKIE_NAME = "cinetrack_session";

const USER_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const ADMIN_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function getAuthSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "AUTH_SECRET environment variable must be defined and at least 16 characters long."
    );
  }
  return new TextEncoder().encode(secret);
}

export function getSessionDurationSeconds(role: UserRole): number {
  return role === "ADMIN" || role === "SUPER_ADMIN"
    ? ADMIN_TTL_SECONDS
    : USER_TTL_SECONDS;
}

/**
 * Sign a JWT session token using HS256 via jose.
 * Edge/Proxy & Node.js runtime compatible.
 */
export async function signSessionToken(
  payload: SessionPayload
): Promise<string> {
  const secretKey = getAuthSecretKey();
  const ttlSeconds = getSessionDurationSeconds(payload.role);

  return new SignJWT({
    userId: payload.userId,
    email: payload.email,
    role: payload.role,
    status: payload.status,
    name: payload.name,
    tokenVersion: payload.tokenVersion,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(secretKey);
}

/**
 * Verify a JWT session token. Returns null if invalid, expired, or tampered.
 */
export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  if (!token) return null;

  try {
    const secretKey = getAuthSecretKey();
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.role !== "string" ||
      typeof payload.status !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.tokenVersion !== "number"
    ) {
      return null;
    }

    return {
      userId: payload.userId,
      email: payload.email,
      role: payload.role as SessionPayload["role"],
      status: payload.status as SessionPayload["status"],
      name: payload.name,
      tokenVersion: payload.tokenVersion,
    };
  } catch {
    return null;
  }
}

/**
 * Set the HTTP-only session cookie in Next.js Route Handlers / Server Actions.
 */
export async function setSessionCookie(
  token: string,
  role: UserRole
): Promise<void> {
  const cookieStore = await cookies();
  const maxAge = getSessionDurationSeconds(role);

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

/**
 * Clear the HTTP-only session cookie.
 */
export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Read the raw session token from the incoming request cookies.
 */
export async function getSessionCookieToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value;
}
