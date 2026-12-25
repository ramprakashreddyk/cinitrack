import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongodb";
import {
  MOVIE_LANGUAGES,
  MOVIE_VERDICTS,
  MovieModel,
  type MovieLanguage,
  type MovieVerdict,
} from "@/lib/db/models/movie.model";
import { PersonModel } from "@/lib/db/models/person.model";
import { ProductionHouseModel } from "@/lib/db/models/production-house.model";
import { getMovieReleaseStatus } from "@/lib/dates";
import { getResolvedVerdictKey } from "@/lib/format";
import { getDirectorFilmography } from "@/lib/movies";
import { paginateArray, parsePageParam } from "@/lib/pagination";
import { checkPassword, isLoggedIn } from "@/lib/session";

interface ImportMovieInput {
  title?: unknown;
  releaseDate?: unknown;
  verdict?: unknown;
  language?: unknown;
  actor?: unknown;
  actorId?: unknown;
  actress?: unknown;
  actressId?: unknown;
  productionHouse?: unknown;
  productionHouseId?: unknown;
  targetCollection?: unknown;
  collection?: unknown;
  achievedCollection?: unknown;
  dailyCollections?: unknown;
}

async function isAuthorized(request: NextRequest): Promise<boolean> {
  if (await isLoggedIn()) return true;
  const authHeader = request.headers.get("authorization") ?? "";
  if (authHeader.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    return checkPassword(token);
  }
  return false;
}

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function resolvePersonId(
  idValue: unknown,
  nameValue: unknown,
  cache: Map<string, string>
): Promise<string | null> {
  const rawId = typeof idValue === "string" ? idValue.trim() : "";
  if (rawId && mongoose.Types.ObjectId.isValid(rawId)) {
    return rawId;
  }

  const name = typeof nameValue === "string" ? nameValue.trim() : "";
  if (!name) return null;

  const cacheKey = name.toLowerCase();
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const existing = await PersonModel.findOne({
    name: { $regex: `^${escapeRegex(name)}$`, $options: "i" },
  }).lean<{ _id: { toString(): string } } | null>();

  if (existing) {
    const resolved = existing._id.toString();
    cache.set(cacheKey, resolved);
    return resolved;
  }

  try {
    const created = await PersonModel.create({ name });
    const resolved = created._id.toString();
    cache.set(cacheKey, resolved);
    return resolved;
  } catch {
    const retry = await PersonModel.findOne({
      name: { $regex: `^${escapeRegex(name)}$`, $options: "i" },
    }).lean<{ _id: { toString(): string } } | null>();
    if (retry) {
      const resolved = retry._id.toString();
      cache.set(cacheKey, resolved);
      return resolved;
    }
    return null;
  }
}

async function resolveProductionHouseId(
  idValue: unknown,
  nameValue: unknown,
  cache: Map<string, string>
): Promise<string | null> {
  const rawId = typeof idValue === "string" ? idValue.trim() : "";
  if (rawId && mongoose.Types.ObjectId.isValid(rawId)) {
    return rawId;
  }

  const name = typeof nameValue === "string" ? nameValue.trim() : "";
  if (!name) return null;

  const cacheKey = name.toLowerCase();
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const existing = await ProductionHouseModel.findOne({
    name: { $regex: `^${escapeRegex(name)}$`, $options: "i" },
  }).lean<{ _id: { toString(): string } } | null>();

  if (existing) {
    const resolved = existing._id.toString();
    cache.set(cacheKey, resolved);
    return resolved;
  }

  try {
    const created = await ProductionHouseModel.create({ name });
    const resolved = created._id.toString();
    cache.set(cacheKey, resolved);
    return resolved;
  } catch {
    const retry = await ProductionHouseModel.findOne({
      name: { $regex: `^${escapeRegex(name)}$`, $options: "i" },
    }).lean<{ _id: { toString(): string } } | null>();
    if (retry) {
      const resolved = retry._id.toString();
      cache.set(cacheKey, resolved);
      return resolved;
    }
    return null;
  }
}

function parseOptionalNumber(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

function parseVerdict(value: unknown): MovieVerdict | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase().replace(/\s+/g, "-");
  return (MOVIE_VERDICTS as readonly string[]).includes(normalized)
    ? (normalized as MovieVerdict)
    : null;
}

function parseLanguage(value: unknown): MovieLanguage | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().toLowerCase();
  const match = MOVIE_LANGUAGES.find((l) => l.toLowerCase() === trimmed);
  return match ?? null;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const filmography = await getDirectorFilmography(id);
  if (!filmography) {
    return NextResponse.json({ error: "Director not found." }, { status: 404 });
  }

  const searchParams = request.nextUrl.searchParams;
  const verdictFilter = (searchParams.get("verdict") ?? "all").trim().toLowerCase();
  const pageParam = searchParams.get("page");
  const limitParam = searchParams.get("limit");

  const now = new Date();
  const filteredMovies = filmography.movies.filter((movie) => {
    if (!verdictFilter || verdictFilter === "all") return true;
    if (verdictFilter === "upcoming") {
      return getMovieReleaseStatus(movie.releaseDate, now).status === "upcoming";
    }
    const resolved = getResolvedVerdictKey(
      movie.targetCollection,
      movie.achievedCollection,
      movie.verdict
    );
    return resolved === verdictFilter;
  });

  if (pageParam || limitParam) {
    const page = parsePageParam(pageParam ?? undefined);
    const limit = Math.min(Math.max(parsePageParam(limitParam ?? "20"), 1), 100);
    const paged = paginateArray(filteredMovies, page, limit);
    return NextResponse.json({
      ...filmography,
      movies: paged.items,
      pagination: {
        total: paged.total,
        page: paged.page,
        limit: paged.limit,
        totalPages: paged.totalPages,
      },
    });
  }

  return NextResponse.json({
    ...filmography,
    movies: filteredMovies,
  });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized(request))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid director ID." }, { status: 400 });
  }

  await connectToDatabase();
  const director = await PersonModel.findById(id).lean<{
    _id: { toString(): string };
    name: string;
  } | null>();
  if (!director) {
    return NextResponse.json({ error: "Director not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const items: ImportMovieInput[] | null = Array.isArray(body)
    ? (body as ImportMovieInput[])
    : body &&
        typeof body === "object" &&
        "movies" in body &&
        Array.isArray((body as { movies: unknown }).movies)
      ? ((body as { movies: ImportMovieInput[] }).movies)
      : null;

  if (!items || items.length === 0) {
    return NextResponse.json(
      { error: "Provide a non-empty array of movie objects." },
      { status: 400 }
    );
  }

  const mode = request.nextUrl.searchParams.get("mode") === "skip" ? "skip" : "upsert";
  const existingDocs = await MovieModel.find({ directorId: id }).lean<
    { _id: { toString(): string }; title: string; verdict?: MovieVerdict | null }[]
  >();
  const existingByTitle = new Map(
    existingDocs.map((doc) => [doc.title.trim().toLowerCase(), doc._id.toString()])
  );

  const personCache = new Map<string, string>();
  const houseCache = new Map<string, string>();

  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  const errors: { index: number; title?: string; error: string }[] = [];

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const title = typeof item.title === "string" ? item.title.trim() : "";
    const releaseRaw =
      typeof item.releaseDate === "string" ? item.releaseDate.trim() : "";

    if (!title || !releaseRaw) {
      errors.push({
        index: i,
        title: title || undefined,
        error: "Both title and releaseDate are required.",
      });
      continue;
    }

    const releaseDate = new Date(releaseRaw);
    if (Number.isNaN(releaseDate.getTime())) {
      errors.push({
        index: i,
        title,
        error: `Invalid releaseDate "${releaseRaw}".`,
      });
      continue;
    }

    const [actorId, actressId, productionHouseId] = await Promise.all([
      resolvePersonId(item.actorId, item.actor, personCache),
      resolvePersonId(item.actressId, item.actress, personCache),
      resolveProductionHouseId(
        item.productionHouseId,
        item.productionHouse,
        houseCache
      ),
    ]);

    const targetCollection = parseOptionalNumber(item.targetCollection);
    const verdict = parseVerdict(item.verdict);
    const language = parseLanguage(item.language);
    const summaryCollection = parseOptionalNumber(
      item.collection ?? item.achievedCollection
    );

    let dailyCollections: { date: Date; amount: number }[] = [];
    if (Array.isArray(item.dailyCollections)) {
      dailyCollections = item.dailyCollections
        .map((entry) => {
          if (!entry || typeof entry !== "object") return null;
          const e = entry as { date?: unknown; amount?: unknown };
          const d = typeof e.date === "string" ? new Date(e.date) : null;
          const a = parseOptionalNumber(e.amount);
          if (!d || Number.isNaN(d.getTime()) || a == null) return null;
          return { date: d, amount: a };
        })
        .filter((x): x is { date: Date; amount: number } => x !== null);
    } else if (summaryCollection != null) {
      dailyCollections = [{ date: releaseDate, amount: summaryCollection }];
    }

    const titleKey = title.toLowerCase();
    const existingId = existingByTitle.get(titleKey);

    if (existingId) {
      if (mode === "upsert") {
        const updatePayload: Record<string, unknown> = {
          title,
          actorId,
          actressId,
          directorId: id,
          productionHouseId,
          releaseDate,
        };
        if (item.targetCollection !== undefined) {
          updatePayload.targetCollection = targetCollection;
        }
        if (item.verdict !== undefined) {
          updatePayload.verdict = verdict;
        }
        if (item.language !== undefined) {
          updatePayload.language = language;
        }
        if (dailyCollections.length > 0) {
          updatePayload.dailyCollections = dailyCollections;
        }
        await MovieModel.findByIdAndUpdate(existingId, updatePayload, {
          strict: false,
        });
        updated += 1;
      } else {
        skipped += 1;
      }
      continue;
    }

    const created = await MovieModel.create({
      title,
      actorId,
      actressId,
      directorId: id,
      productionHouseId,
      releaseDate,
      targetCollection,
      verdict,
      language,
      dailyCollections,
    });
    existingByTitle.set(titleKey, created._id.toString());
    inserted += 1;
  }

  revalidatePath("/");
  revalidatePath("/movies");
  revalidatePath("/leaderboard");
  revalidatePath("/directors");
  revalidatePath(`/directors/${id}`);
  revalidatePath("/people");
  revalidatePath("/production-houses");

  const updatedFilmography = await getDirectorFilmography(id);

  return NextResponse.json(
    {
      inserted,
      updated,
      skipped,
      errors,
      filmography: updatedFilmography,
    },
    { status: errors.length > 0 && inserted === 0 && updated === 0 ? 400 : 200 }
  );
}
