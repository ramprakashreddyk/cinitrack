import { connectToDatabase } from "@/lib/db/mongodb";
import {
  MovieModel,
  type OttProviderEntry,
} from "@/lib/db/models/movie.model";
import type { MovieLanguage } from "@/lib/movie-constants";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_POSTER_BASE = "https://image.tmdb.org/t/p/w500";
const TMDB_BACKDROP_BASE = "https://image.tmdb.org/t/p/w1280";
const TMDB_PROFILE_BASE = "https://image.tmdb.org/t/p/w185";
const TMDB_LOGO_BASE = "https://image.tmdb.org/t/p/w92";

const TMDB_LANG_TO_APP: Record<string, MovieLanguage> = {
  te: "Telugu",
  hi: "Hindi",
  ta: "Tamil",
  ml: "Malayalam",
  kn: "Kannada",
  en: "English",
};

export const DEFAULT_TMDB_LANGUAGES = ["te", "hi", "ta", "ml", "kn", "en"] as const;

export interface TmdbCandidateMovie {
  tmdbId: number;
  title: string;
  releaseDate: string; // YYYY-MM-DD
  language: MovieLanguage | null;
  originalLanguage: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  trailerKey: string | null;
  overview: string;
  tagline: string | null;
  runtime: number | null;
  genres: string[];
  certification: string | null;
  tmdbRating: number | null;
  ottProviders: OttProviderEntry[];
  popularity: number;
  director: string | null;
  directorPhotoUrl: string | null;
  actor: string | null;
  actorPhotoUrl: string | null;
  actress: string | null;
  actressPhotoUrl: string | null;
  musicDirector: string | null;
  musicDirectorPhotoUrl: string | null;
  productionHouse: string | null;
  alreadyExists: boolean;
}

export interface TmdbSearchHit {
  tmdbId: number;
  title: string;
  releaseDate: string;
  language: MovieLanguage | null;
  posterUrl: string | null;
  overview: string;
}

export interface TmdbPersonFilmographyResult {
  tmdbPersonId: number;
  name: string;
  photoUrl: string | null;
  bio: string | null;
  movies: TmdbCandidateMovie[];
}

interface TmdbDiscoverResult {
  id: number;
  title: string;
  release_date?: string;
  original_language?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  overview?: string;
  popularity?: number;
  vote_average?: number;
}

interface TmdbMovieDetails {
  id: number;
  title: string;
  release_date?: string;
  original_language?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  overview?: string;
  tagline?: string;
  runtime?: number | null;
  vote_average?: number;
  genres?: { id: number; name: string }[];
  production_companies?: { id: number; name: string }[];
  credits?: {
    cast?: {
      name: string;
      gender?: number;
      order?: number;
      profile_path?: string | null;
    }[];
    crew?: {
      name: string;
      job?: string;
      profile_path?: string | null;
    }[];
  };
  videos?: {
    results?: {
      key: string;
      site: string;
      type: string;
      official?: boolean;
    }[];
  };
  release_dates?: {
    results?: {
      iso_3166_1: string;
      release_dates?: { certification?: string }[];
    }[];
  };
  "watch/providers"?: {
    results?: Record<
      string,
      {
        flatrate?: { provider_name: string; logo_path?: string | null }[];
        rent?: { provider_name: string; logo_path?: string | null }[];
        buy?: { provider_name: string; logo_path?: string | null }[];
      }
    >;
  };
}

export function getTmdbApiKey(): string | null {
  const key = process.env.TMDB_API_KEY?.trim();
  return key || null;
}

function formatDateYmd(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getWeekDateRange(offsetWeeks = 0): {
  startDate: string;
  endDate: string;
  weekKey: string;
} {
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() + diffToMonday + offsetWeeks * 7);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  return {
    startDate: formatDateYmd(monday),
    endDate: formatDateYmd(sunday),
    weekKey: formatDateYmd(monday),
  };
}

async function tmdbFetch<T>(
  path: string,
  params: Record<string, string>,
  retries = 2
): Promise<T> {
  const apiKey = getTmdbApiKey();
  if (!apiKey) {
    throw new Error(
      "TMDB_API_KEY is not configured. Add a free TMDB API key to .env.local to fetch releases."
    );
  }

  const url = new URL(`${TMDB_BASE_URL}${path}`);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }

  const isBearer = apiKey.length > 40;
  if (!isBearer) {
    url.searchParams.set("api_key", apiKey);
  }

  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url.toString(), {
        headers: isBearer ? { Authorization: `Bearer ${apiKey}` } : undefined,
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      });

      if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new Error(`TMDB API error (${res.status}): ${body || res.statusText}`);
      }

      return (await res.json()) as T;
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
      }
    }
  }

  const causeMsg =
    lastError instanceof Error && lastError.cause instanceof Error
      ? ` (${lastError.cause.message})`
      : "";
  const baseMsg =
    lastError instanceof Error ? lastError.message : "TMDB request failed";
  throw new Error(`${baseMsg}${causeMsg}`);
}

function profileUrl(path?: string | null): string | null {
  return path ? `${TMDB_PROFILE_BASE}${path}` : null;
}

function extractCredits(details: TmdbMovieDetails) {
  const crew = details.credits?.crew ?? [];
  const cast = [...(details.credits?.cast ?? [])].sort(
    (a, b) => (a.order ?? 999) - (b.order ?? 999)
  );

  const directorEntry = crew.find((c) => c.job === "Director");
  const musicEntry = crew.find(
    (c) =>
      c.job === "Original Music Composer" ||
      c.job === "Music" ||
      c.job === "Music Director"
  );

  const maleLead = cast.find((c) => c.gender === 2) ?? null;
  const femaleLead = cast.find((c) => c.gender === 1) ?? null;

  const actorEntry = maleLead ?? cast[0] ?? null;
  const actressEntry =
    femaleLead ??
    cast.find((c) => c.name.trim() !== actorEntry?.name.trim()) ??
    null;

  const productionHouse =
    details.production_companies?.[0]?.name.trim() || null;

  return {
    director: directorEntry?.name.trim() || null,
    directorPhotoUrl: profileUrl(directorEntry?.profile_path),
    actor: actorEntry?.name.trim() || null,
    actorPhotoUrl: profileUrl(actorEntry?.profile_path),
    actress: actressEntry?.name.trim() || null,
    actressPhotoUrl: profileUrl(actressEntry?.profile_path),
    musicDirector: musicEntry?.name.trim() || null,
    musicDirectorPhotoUrl: profileUrl(musicEntry?.profile_path),
    productionHouse,
  };
}

function extractTrailerKey(details: TmdbMovieDetails): string | null {
  const yt = (details.videos?.results ?? []).filter(
    (v) => v.site === "YouTube" && v.key
  );
  if (yt.length === 0) return null;
  const best =
    yt.find((v) => v.type === "Trailer" && v.official) ??
    yt.find((v) => v.type === "Trailer") ??
    yt.find((v) => v.type === "Teaser") ??
    yt[0];
  return best?.key ?? null;
}

function extractCertification(details: TmdbMovieDetails): string | null {
  const results = details.release_dates?.results ?? [];
  const inEntry = results.find((r) => r.iso_3166_1 === "IN");
  const usEntry = results.find((r) => r.iso_3166_1 === "US");
  for (const entry of [inEntry, usEntry]) {
    const cert = entry?.release_dates
      ?.map((d) => d.certification?.trim())
      .find(Boolean);
    if (cert) return cert;
  }
  return null;
}

function extractOttProviders(details: TmdbMovieDetails): OttProviderEntry[] {
  const inProviders = details["watch/providers"]?.results?.IN;
  if (!inProviders) return [];

  const seen = new Set<string>();
  const out: OttProviderEntry[] = [];

  const addGroup = (
    list: { provider_name: string; logo_path?: string | null }[] | undefined,
    type: "stream" | "rent" | "buy"
  ) => {
    for (const item of list ?? []) {
      const name = item.provider_name?.trim();
      if (!name || seen.has(name.toLowerCase())) continue;
      seen.add(name.toLowerCase());
      out.push({
        name,
        logoUrl: item.logo_path ? `${TMDB_LOGO_BASE}${item.logo_path}` : null,
        type,
      });
      if (out.length >= 6) return;
    }
  };

  addGroup(inProviders.flatrate, "stream");
  if (out.length < 4) addGroup(inProviders.rent, "rent");
  if (out.length < 4) addGroup(inProviders.buy, "buy");

  return out;
}

function mapDetailsToCandidate(
  details: TmdbMovieDetails,
  fallbackDate = ""
): TmdbCandidateMovie {
  const credits = extractCredits(details);
  const origLang = (details.original_language ?? "").toLowerCase();
  const releaseDate = details.release_date || fallbackDate;

  return {
    tmdbId: details.id,
    title: details.title.trim(),
    releaseDate,
    language: TMDB_LANG_TO_APP[origLang] ?? null,
    originalLanguage: origLang,
    posterUrl: details.poster_path
      ? `${TMDB_POSTER_BASE}${details.poster_path}`
      : null,
    backdropUrl: details.backdrop_path
      ? `${TMDB_BACKDROP_BASE}${details.backdrop_path}`
      : null,
    trailerKey: extractTrailerKey(details),
    overview: (details.overview ?? "").trim(),
    tagline: details.tagline?.trim() || null,
    runtime:
      details.runtime && details.runtime > 0 ? details.runtime : null,
    genres: (details.genres ?? []).map((g) => g.name.trim()).filter(Boolean),
    certification: extractCertification(details),
    tmdbRating:
      details.vote_average && details.vote_average > 0
        ? Math.round(details.vote_average * 10) / 10
        : null,
    ottProviders: extractOttProviders(details),
    popularity: 0,
    ...credits,
    alreadyExists: false,
  };
}

export async function fetchTmdbMovieFullDetails(
  tmdbId: number
): Promise<TmdbCandidateMovie> {
  const details = await tmdbFetch<TmdbMovieDetails>(
    `/movie/${tmdbId}`,
    {
      append_to_response: "credits,videos,release_dates,watch/providers",
    },
    1
  );
  return mapDetailsToCandidate(details);
}

async function markExistingMovies(
  candidates: TmdbCandidateMovie[]
): Promise<TmdbCandidateMovie[]> {
  if (candidates.length === 0) return [];
  await connectToDatabase();

  const tmdbIds = candidates.map((m) => m.tmdbId);
  const titles = candidates.map((m) => m.title.trim());

  const existing = await MovieModel.find({
    $or: [
      { tmdbId: { $in: tmdbIds } },
      { title: { $in: titles.map((t) => new RegExp(`^${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i")) } },
    ],
  })
    .select("title tmdbId")
    .lean<{ title: string; tmdbId?: number | null }[]>();

  const existingTmdbIds = new Set(
    existing.map((e) => e.tmdbId).filter((id): id is number => id != null)
  );
  const existingTitles = new Set(
    existing.map((e) => e.title.trim().toLowerCase())
  );

  return candidates.map((m) => ({
    ...m,
    alreadyExists:
      existingTmdbIds.has(m.tmdbId) ||
      existingTitles.has(m.title.trim().toLowerCase()),
  }));
}

export async function fetchWeeklyTmdbReleases(options: {
  startDate: string;
  endDate: string;
  languages?: string[];
}): Promise<TmdbCandidateMovie[]> {
  const langs =
    options.languages && options.languages.length > 0
      ? options.languages
      : [...DEFAULT_TMDB_LANGUAGES];

  const discoverData = await tmdbFetch<{ results?: TmdbDiscoverResult[] }>(
    "/discover/movie",
    {
      region: "IN",
      "release_date.gte": options.startDate,
      "release_date.lte": options.endDate,
      with_original_language: langs.join("|"),
      with_release_type: "2|3",
      sort_by: "popularity.desc",
      page: "1",
    }
  );

  const rawResults = (discoverData.results ?? []).slice(0, 24);
  if (rawResults.length === 0) {
    return [];
  }

  const enriched: TmdbCandidateMovie[] = [];
  const BATCH_SIZE = 5;
  for (let i = 0; i < rawResults.length; i += BATCH_SIZE) {
    const chunk = rawResults.slice(i, i + BATCH_SIZE);
    const chunkResults = await Promise.all(
      chunk.map(async (item): Promise<TmdbCandidateMovie> => {
        try {
          const full = await fetchTmdbMovieFullDetails(item.id);
          return {
            ...full,
            releaseDate: full.releaseDate || item.release_date || options.startDate,
            popularity: item.popularity ?? 0,
          };
        } catch {
          const origLang = (item.original_language ?? "").toLowerCase();
          return {
            tmdbId: item.id,
            title: item.title.trim(),
            releaseDate: item.release_date || options.startDate,
            language: TMDB_LANG_TO_APP[origLang] ?? null,
            originalLanguage: origLang,
            posterUrl: item.poster_path
              ? `${TMDB_POSTER_BASE}${item.poster_path}`
              : null,
            backdropUrl: item.backdrop_path
              ? `${TMDB_BACKDROP_BASE}${item.backdrop_path}`
              : null,
            trailerKey: null,
            overview: (item.overview ?? "").trim(),
            tagline: null,
            runtime: null,
            genres: [],
            certification: null,
            tmdbRating:
              item.vote_average && item.vote_average > 0
                ? Math.round(item.vote_average * 10) / 10
                : null,
            ottProviders: [],
            popularity: item.popularity ?? 0,
            director: null,
            directorPhotoUrl: null,
            actor: null,
            actorPhotoUrl: null,
            actress: null,
            actressPhotoUrl: null,
            musicDirector: null,
            musicDirectorPhotoUrl: null,
            productionHouse: null,
            alreadyExists: false,
          };
        }
      })
    );
    enriched.push(...chunkResults);
  }

  return markExistingMovies(enriched);
}

export async function fetchTrendingTmdbMovies(
  languages?: string[]
): Promise<TmdbCandidateMovie[]> {
  const langSet = new Set(
    languages && languages.length > 0 ? languages : [...DEFAULT_TMDB_LANGUAGES]
  );

  const trendingData = await tmdbFetch<{ results?: TmdbDiscoverResult[] }>(
    "/trending/movie/week",
    { page: "1" }
  );

  const filtered = (trendingData.results ?? [])
    .filter((item) =>
      langSet.has((item.original_language ?? "").toLowerCase())
    )
    .slice(0, 20);

  if (filtered.length === 0) return [];

  const enriched: TmdbCandidateMovie[] = [];
  const BATCH_SIZE = 5;
  for (let i = 0; i < filtered.length; i += BATCH_SIZE) {
    const chunk = filtered.slice(i, i + BATCH_SIZE);
    const chunkResults = await Promise.all(
      chunk.map(async (item): Promise<TmdbCandidateMovie> => {
        try {
          const full = await fetchTmdbMovieFullDetails(item.id);
          return { ...full, popularity: item.popularity ?? 0 };
        } catch {
          const origLang = (item.original_language ?? "").toLowerCase();
          return {
            tmdbId: item.id,
            title: item.title.trim(),
            releaseDate: item.release_date || "",
            language: TMDB_LANG_TO_APP[origLang] ?? null,
            originalLanguage: origLang,
            posterUrl: item.poster_path
              ? `${TMDB_POSTER_BASE}${item.poster_path}`
              : null,
            backdropUrl: item.backdrop_path
              ? `${TMDB_BACKDROP_BASE}${item.backdrop_path}`
              : null,
            trailerKey: null,
            overview: (item.overview ?? "").trim(),
            tagline: null,
            runtime: null,
            genres: [],
            certification: null,
            tmdbRating:
              item.vote_average && item.vote_average > 0
                ? Math.round(item.vote_average * 10) / 10
                : null,
            ottProviders: [],
            popularity: item.popularity ?? 0,
            director: null,
            directorPhotoUrl: null,
            actor: null,
            actorPhotoUrl: null,
            actress: null,
            actressPhotoUrl: null,
            musicDirector: null,
            musicDirectorPhotoUrl: null,
            productionHouse: null,
            alreadyExists: false,
          };
        }
      })
    );
    enriched.push(...chunkResults);
  }

  return markExistingMovies(enriched);
}

export async function searchTmdbMovies(query: string): Promise<TmdbSearchHit[]> {
  const clean = query.trim();
  if (!clean) return [];

  const data = await tmdbFetch<{ results?: TmdbDiscoverResult[] }>(
    "/search/movie",
    {
      query: clean,
      include_adult: "false",
      page: "1",
    }
  );

  return (data.results ?? []).slice(0, 8).map((item) => {
    const origLang = (item.original_language ?? "").toLowerCase();
    return {
      tmdbId: item.id,
      title: item.title.trim(),
      releaseDate: item.release_date || "",
      language: TMDB_LANG_TO_APP[origLang] ?? null,
      posterUrl: item.poster_path
        ? `${TMDB_POSTER_BASE}${item.poster_path}`
        : null,
      overview: (item.overview ?? "").trim(),
    };
  });
}

export async function findBestTmdbMatch(
  title: string,
  releaseDate?: Date
): Promise<TmdbCandidateMovie | null> {
  const hits = await searchTmdbMovies(title);
  if (hits.length === 0) return null;

  const targetYear = releaseDate ? releaseDate.getFullYear() : null;
  const bestHit =
    (targetYear
      ? hits.find(
          (h) =>
            h.releaseDate &&
            Math.abs(Number(h.releaseDate.slice(0, 4)) - targetYear) <= 1
        )
      : undefined) ?? hits[0];

  return fetchTmdbMovieFullDetails(bestHit.tmdbId);
}

export async function fetchTmdbPersonFilmography(
  personName: string,
  roleFilter: "director" | "cast" | "all" = "all"
): Promise<TmdbPersonFilmographyResult | null> {
  const search = await tmdbFetch<{
    results?: { id: number; name: string; profile_path?: string | null }[];
  }>("/search/person", { query: personName.trim(), page: "1" });

  const match = search.results?.[0];
  if (!match) return null;

  const personDetails = await tmdbFetch<{
    id: number;
    name: string;
    biography?: string;
    profile_path?: string | null;
    movie_credits?: {
      cast?: (TmdbDiscoverResult & { character?: string })[];
      crew?: (TmdbDiscoverResult & { job?: string })[];
    };
  }>(`/person/${match.id}`, {
    append_to_response: "movie_credits",
  });

  const rawPool: TmdbDiscoverResult[] = [];
  if (roleFilter === "director" || roleFilter === "all") {
    const directed = (personDetails.movie_credits?.crew ?? []).filter(
      (c) => c.job === "Director"
    );
    rawPool.push(...directed);
  }
  if (roleFilter === "cast" || roleFilter === "all") {
    rawPool.push(...(personDetails.movie_credits?.cast ?? []));
  }

  // Deduplicate by movie id and sort newest first
  const byId = new Map<number, TmdbDiscoverResult>();
  for (const item of rawPool) {
    if (!item.release_date) continue;
    if (!byId.has(item.id)) {
      byId.set(item.id, item);
    }
  }

  const sorted = [...byId.values()]
    .sort((a, b) => (b.release_date ?? "").localeCompare(a.release_date ?? ""))
    .slice(0, 20);

  const candidates: TmdbCandidateMovie[] = sorted.map((item) => {
    const origLang = (item.original_language ?? "").toLowerCase();
    return {
      tmdbId: item.id,
      title: item.title.trim(),
      releaseDate: item.release_date || "",
      language: TMDB_LANG_TO_APP[origLang] ?? null,
      originalLanguage: origLang,
      posterUrl: item.poster_path
        ? `${TMDB_POSTER_BASE}${item.poster_path}`
        : null,
      backdropUrl: item.backdrop_path
        ? `${TMDB_BACKDROP_BASE}${item.backdrop_path}`
        : null,
      trailerKey: null,
      overview: (item.overview ?? "").trim(),
      tagline: null,
      runtime: null,
      genres: [],
      certification: null,
      tmdbRating:
        item.vote_average && item.vote_average > 0
          ? Math.round(item.vote_average * 10) / 10
          : null,
      ottProviders: [],
      popularity: item.popularity ?? 0,
      director: roleFilter === "director" ? personDetails.name : null,
      directorPhotoUrl:
        roleFilter === "director" ? profileUrl(personDetails.profile_path) : null,
      actor: null,
      actorPhotoUrl: null,
      actress: null,
      actressPhotoUrl: null,
      musicDirector: null,
      musicDirectorPhotoUrl: null,
      productionHouse: null,
      alreadyExists: false,
    };
  });

  const marked = await markExistingMovies(candidates);

  return {
    tmdbPersonId: personDetails.id,
    name: personDetails.name,
    photoUrl: profileUrl(personDetails.profile_path),
    bio: personDetails.biography?.trim() || null,
    movies: marked,
  };
}
