import type { ApiResponse } from "@/types";

export class HttpClientError extends Error {
  statusCode: number;
  errors?: Record<string, string[]>;

  constructor(
    message: string,
    statusCode: number = 500,
    errors?: Record<string, string[]>
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  skipDedupe?: boolean;
}

interface DedupeEntry {
  promise: Promise<unknown>;
  expiresAt: number;
}

const getRequestCache = new Map<string, DedupeEntry>();
const STRICT_MODE_DEDUPE_MS = 1000;

async function executeRequest<T>(
  endpoint: string,
  options: RequestOptions
): Promise<T> {
  const { body, headers, skipDedupe: _skip, ...rest } = options;

  let response: Response;
  try {
    response = await fetch(endpoint, {
      ...rest,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new HttpClientError(
      "Network error occurred. Please check your connection.",
      0
    );
  }

  let parsed: ApiResponse<T> | null = null;
  try {
    parsed = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new HttpClientError(
      `Unexpected server response (${response.status})`,
      response.status
    );
  }

  if (!response.ok || !parsed.success) {
    throw new HttpClientError(
      parsed.message || "Request failed. Please try again.",
      response.status,
      parsed.errors
    );
  }

  return parsed.data as T;
}

/**
 * Centralized typed HTTP client for all frontend-to-API requests.
 * - Normalizes ApiResponse<T> envelopes and network errors.
 * - Deduplicates identical concurrent/StrictMode GET requests so only 1 network call fires.
 * - Automatically clears GET dedupe cache on any mutating request (POST/PATCH/PUT/DELETE).
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const method = (options.method || "GET").toUpperCase();

  if (method !== "GET") {
    getRequestCache.clear();
    return executeRequest<T>(endpoint, options);
  }

  if (!options.skipDedupe) {
    const now = Date.now();
    const cached = getRequestCache.get(endpoint);
    if (cached && cached.expiresAt > now) {
      return cached.promise as Promise<T>;
    }
  }

  const promise = executeRequest<T>(endpoint, options).catch((err) => {
    getRequestCache.delete(endpoint);
    throw err;
  });

  getRequestCache.set(endpoint, {
    promise,
    expiresAt: Date.now() + STRICT_MODE_DEDUPE_MS,
  });

  return promise;
}
