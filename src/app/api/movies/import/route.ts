import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/db/mongodb";
import {
  MOVIE_LANGUAGES,
  MovieModel,
  type MovieLanguage,
  type OttProviderEntry,
} from "@/lib/db/models/movie.model";
import {
  notifyFamilyMoviesAdded,
  resolvePersonId,
  resolveProductionHouseId,
} from "@/lib/entity-resolver";
import { isLoggedIn } from "@/lib/session";
import {
  fetchTmdbMovieFullDetails,
  fetchTrendingTmdbMovies,
  fetchWeeklyTmdbReleases,
  getTmdbApiKey,
  getWeekDateRange,
} from "@/lib/tmdb";

interface ImportMovieInput {
  tmdbId?: number | null;
  title: string;
  releaseDate: string;
  language?: string | null;
  targetCollection?: number | null;
  director?: string | null;
  directorPhotoUrl?: string | null;
  actor?: string | null;
  actorPhotoUrl?: string | null;
  actress?: string | null;
  actressPhotoUrl?: string | null;
  musicDirector?: string | null;
  musicDirectorPhotoUrl?: string | null;
  productionHouse?: string | null;
  posterUrl?: string | null;
  backdropUrl?: string | null;
  trailerKey?: string | null;
  overview?: string | null;
  tagline?: string | null;
  runtime?: number | null;
  genres?: string[];
  certification?: string | null;
  tmdbRating?: number | null;
  ottProviders?: OttProviderEntry[];
}

function normalizeLanguage(value?: string | null): MovieLanguage | null {
  const clean = value?.trim();
  if (!clean) return null;
  return (MOVIE_LANGUAGES as readonly string[]).includes(clean)
    ? (clean as MovieLanguage)
    : null;
}

export async function GET(request: NextRequest) {
  if (!(await isLoggedIn())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sp = request.nextUrl.searchParams;
  const mode = sp.get("mode")?.trim();
  const weekOffsetRaw = Number(sp.get("weekOffset") ?? "0");
  const weekOffset = Number.isFinite(weekOffsetRaw) ? weekOffsetRaw : 0;

  const defaultRange = getWeekDateRange(weekOffset);
  const startDate = sp.get("startDate")?.trim() || defaultRange.startDate;
  const endDate = sp.get("endDate")?.trim() || defaultRange.endDate;
  const languagesParam = sp.get("languages")?.trim();
  const languages = languagesParam
    ? languagesParam.split(",").map((s) => s.trim()).filter(Boolean)
    : undefined;

  if (!getTmdbApiKey()) {
    return NextResponse.json(
      {
        configured: false,
        startDate,
        endDate,
        weekKey: defaultRange.weekKey,
        movies: [],
        error:
          "TMDB_API_KEY is not set in .env.local. Add a free TMDB API key to fetch weekly releases.",
      },
      { status: 200 }
    );
  }

  try {
    const movies =
      mode === "trending"
        ? await fetchTrendingTmdbMovies(languages)
        : await fetchWeeklyTmdbReleases({
            startDate,
            endDate,
            languages,
          });

    return NextResponse.json({
      configured: true,
      startDate,
      endDate,
      weekKey: defaultRange.weekKey,
      movies,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch TMDB releases.";
    return NextResponse.json(
      {
        configured: true,
        startDate,
        endDate,
        weekKey: defaultRange.weekKey,
        movies: [],
        error: message,
      },
      { status: 502 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!(await isLoggedIn())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { movies?: ImportMovieInput[]; notifyFamily?: boolean };
  try {
    body = (await request.json()) as {
      movies?: ImportMovieInput[];
      notifyFamily?: boolean;
    };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const items = Array.isArray(body.movies) ? body.movies : [];
  if (items.length === 0) {
    return NextResponse.json(
      { error: "Select at least one movie to publish." },
      { status: 400 }
    );
  }

  await connectToDatabase();

  let createdCount = 0;
  let skippedCount = 0;
  const createdTitles: string[] = [];
  let lastCreatedId: string | null = null;

  for (const rawItem of items) {
    let item = rawItem;
    const title = item.title?.trim();
    const releaseDateRaw = item.releaseDate?.trim();
    if (!title || !releaseDateRaw) {
      skippedCount += 1;
      continue;
    }

    const releaseDate = new Date(releaseDateRaw);
    if (Number.isNaN(releaseDate.getTime())) {
      skippedCount += 1;
      continue;
    }

    if (item.tmdbId != null) {
      const exists = await MovieModel.exists({ tmdbId: item.tmdbId });
      if (exists) {
        skippedCount += 1;
        continue;
      }

      // Enrich if partial (e.g. from Director Filmography picker)
      if (!item.backdropUrl && !item.trailerKey) {
        try {
          const full = await fetchTmdbMovieFullDetails(item.tmdbId);
          item = {
            ...full,
            ...item,
            language: item.language ?? full.language,
            posterUrl: item.posterUrl ?? full.posterUrl,
            backdropUrl: item.backdropUrl ?? full.backdropUrl,
            trailerKey: item.trailerKey ?? full.trailerKey,
            overview: item.overview ?? full.overview,
            tagline: item.tagline ?? full.tagline,
            runtime: item.runtime ?? full.runtime,
            genres:
              item.genres && item.genres.length > 0 ? item.genres : full.genres,
            certification: item.certification ?? full.certification,
            tmdbRating: item.tmdbRating ?? full.tmdbRating,
            ottProviders:
              item.ottProviders && item.ottProviders.length > 0
                ? item.ottProviders
                : full.ottProviders,
            director: item.director ?? full.director,
            directorPhotoUrl: item.directorPhotoUrl ?? full.directorPhotoUrl,
            actor: item.actor ?? full.actor,
            actorPhotoUrl: item.actorPhotoUrl ?? full.actorPhotoUrl,
            actress: item.actress ?? full.actress,
            actressPhotoUrl: item.actressPhotoUrl ?? full.actressPhotoUrl,
            musicDirector: item.musicDirector ?? full.musicDirector,
            musicDirectorPhotoUrl:
              item.musicDirectorPhotoUrl ?? full.musicDirectorPhotoUrl,
            productionHouse: item.productionHouse ?? full.productionHouse,
          };
        } catch {
          // Proceed with whatever fields we have
        }
      }
    }

    const [directorId, actorId, actressId, musicDirectorId, productionHouseId] =
      await Promise.all([
        resolvePersonId(item.director, item.directorPhotoUrl),
        resolvePersonId(item.actor, item.actorPhotoUrl),
        resolvePersonId(item.actress, item.actressPhotoUrl),
        resolvePersonId(item.musicDirector, item.musicDirectorPhotoUrl),
        resolveProductionHouseId(item.productionHouse),
      ]);

    const targetCollection =
      item.targetCollection != null &&
      Number.isFinite(Number(item.targetCollection)) &&
      Number(item.targetCollection) >= 0
        ? Number(item.targetCollection)
        : null;

    const created = await MovieModel.create({
      title,
      releaseDate,
      language: normalizeLanguage(item.language),
      targetCollection,
      directorId,
      actorId,
      actressId,
      musicDirectorId,
      productionHouseId,
      tmdbId: item.tmdbId ?? null,
      posterUrl: item.posterUrl ?? null,
      backdropUrl: item.backdropUrl ?? null,
      trailerKey: item.trailerKey ?? null,
      overview: item.overview ?? null,
      tagline: item.tagline ?? null,
      runtime: item.runtime ?? null,
      genres: Array.isArray(item.genres) ? item.genres : [],
      certification: item.certification ?? null,
      tmdbRating: item.tmdbRating ?? null,
      ottProviders: Array.isArray(item.ottProviders) ? item.ottProviders : [],
    });

    createdCount += 1;
    createdTitles.push(title);
    lastCreatedId = created._id.toString();
  }

  let pushResult = { sent: 0, failed: 0, removed: 0 };
  if (createdCount > 0 && body.notifyFamily !== false) {
    pushResult = await notifyFamilyMoviesAdded({
      titles: createdTitles,
      url:
        createdCount === 1 && lastCreatedId
          ? `/movies/${lastCreatedId}`
          : "/movies?status=upcoming",
    });
  }

  revalidatePath("/");
  revalidatePath("/movies");
  revalidatePath("/directors");
  revalidatePath("/calendar");
  revalidatePath("/people");
  revalidatePath("/production-houses");
  revalidatePath("/leaderboard");
  revalidatePath("/compare");

  return NextResponse.json({
    createdCount,
    skippedCount,
    createdTitles,
    pushResult,
  });
}
