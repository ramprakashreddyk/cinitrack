import "server-only";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongodb";
import {
  MovieModel,
  type FamilyVotes,
  type FamilyWatchStatus,
  type MovieAttributes,
  type MovieLanguage,
  type MovieVerdict,
  type OttProviderEntry,
} from "@/lib/db/models/movie.model";
import { PersonModel } from "@/lib/db/models/person.model";
import { ProductionHouseModel } from "@/lib/db/models/production-house.model";
import {
  getMonthKey,
  getMovieReleaseStatus,
  type MovieReleaseStatus,
} from "@/lib/dates";
import { getResolvedVerdictKey, VERDICT_META } from "@/lib/format";
import { paginateArray, type PaginatedResult } from "@/lib/pagination";

export interface DailyCollection {
  id: string;
  date: Date;
  amount: number;
}

export interface Movie {
  id: string;
  title: string;
  actorId: string | null;
  actor: string;
  actorPhotoUrl: string | null;
  actressId: string | null;
  actress: string;
  actressPhotoUrl: string | null;
  directorId: string | null;
  director: string;
  directorPhotoUrl: string | null;
  musicDirectorId: string | null;
  musicDirector: string;
  musicDirectorPhotoUrl: string | null;
  productionHouseId: string | null;
  productionHouse: string;
  releaseDate: Date;
  targetCollection: number | null;
  verdict: MovieVerdict | null;
  language: MovieLanguage | null;
  tmdbId: number | null;
  posterUrl: string | null;
  backdropUrl: string | null;
  trailerKey: string | null;
  overview: string | null;
  tagline: string | null;
  runtime: number | null;
  genres: string[];
  certification: string | null;
  tmdbRating: number | null;
  ottProviders: OttProviderEntry[];
  familyVotes: FamilyVotes;
  familyStatus: FamilyWatchStatus;
  achievedCollection: number | null;
  dailyCollections: DailyCollection[];
}

type LeanMovie = MovieAttributes & { _id: { toString(): string } };

function idToString(id: unknown): string | null {
  if (id == null) return null;
  return (id as { toString(): string }).toString();
}

async function hydrateMovies(docs: LeanMovie[]): Promise<Movie[]> {
  const personIds = new Set<string>();
  const houseIds = new Set<string>();

  for (const doc of docs) {
    const actorId = idToString(doc.actorId);
    const actressId = idToString(doc.actressId);
    const directorId = idToString(doc.directorId);
    const musicDirectorId = idToString(doc.musicDirectorId);
    const houseId = idToString(doc.productionHouseId);
    if (actorId) personIds.add(actorId);
    if (actressId) personIds.add(actressId);
    if (directorId) personIds.add(directorId);
    if (musicDirectorId) personIds.add(musicDirectorId);
    if (houseId) houseIds.add(houseId);
  }

  const [people, houses] = await Promise.all([
    personIds.size
      ? PersonModel.find({ _id: { $in: [...personIds] } }).lean<
          { _id: { toString(): string }; name: string; photoUrl?: string | null }[]
        >()
      : Promise.resolve([]),
    houseIds.size
      ? ProductionHouseModel.find({ _id: { $in: [...houseIds] } }).lean<
          { _id: { toString(): string }; name: string }[]
        >()
      : Promise.resolve([]),
  ]);

  const personMap = new Map(people.map((p) => [p._id.toString(), p]));
  const houseMap = new Map(houses.map((h) => [h._id.toString(), h.name]));

  return docs.map((doc) => {
    const dailyCollections = (doc.dailyCollections ?? [])
      .map((entry) => ({
        id: entry._id.toString(),
        date: entry.date,
        amount: entry.amount,
      }))
      .sort((a, b) => b.date.getTime() - a.date.getTime());

    const achievedCollection = dailyCollections.length
      ? dailyCollections.reduce((sum, entry) => sum + entry.amount, 0)
      : null;

    const actorId = idToString(doc.actorId);
    const actressId = idToString(doc.actressId);
    const directorId = idToString(doc.directorId);
    const musicDirectorId = idToString(doc.musicDirectorId);
    const productionHouseId = idToString(doc.productionHouseId);

    const actorPerson = actorId ? personMap.get(actorId) : undefined;
    const actressPerson = actressId ? personMap.get(actressId) : undefined;
    const directorPerson = directorId ? personMap.get(directorId) : undefined;
    const musicPerson = musicDirectorId ? personMap.get(musicDirectorId) : undefined;

    return {
      id: doc._id.toString(),
      title: doc.title,
      actorId,
      actor: actorPerson?.name ?? "",
      actorPhotoUrl: actorPerson?.photoUrl ?? null,
      actressId,
      actress: actressPerson?.name ?? "",
      actressPhotoUrl: actressPerson?.photoUrl ?? null,
      directorId,
      director: directorPerson?.name ?? "",
      directorPhotoUrl: directorPerson?.photoUrl ?? null,
      musicDirectorId,
      musicDirector: musicPerson?.name ?? "",
      musicDirectorPhotoUrl: musicPerson?.photoUrl ?? null,
      productionHouseId,
      productionHouse: productionHouseId ? houseMap.get(productionHouseId) ?? "" : "",
      releaseDate: doc.releaseDate,
      targetCollection: doc.targetCollection ?? null,
      verdict: doc.verdict ?? null,
      language: doc.language ?? null,
      tmdbId: doc.tmdbId ?? null,
      posterUrl: doc.posterUrl ?? null,
      backdropUrl: doc.backdropUrl ?? null,
      trailerKey: doc.trailerKey ?? null,
      overview: doc.overview ?? null,
      tagline: doc.tagline ?? null,
      runtime: doc.runtime ?? null,
      genres: doc.genres ?? [],
      certification: doc.certification ?? null,
      tmdbRating: doc.tmdbRating ?? null,
      ottProviders: (doc.ottProviders ?? []).map((p) => ({
        name: p.name,
        logoUrl: p.logoUrl ?? null,
        type: p.type ?? "stream",
      })),
      familyVotes: {
        mustWatch: doc.familyVotes?.mustWatch ?? 0,
        good: doc.familyVotes?.good ?? 0,
        waitOtt: doc.familyVotes?.waitOtt ?? 0,
      },
      familyStatus: {
        watched: doc.familyStatus?.watched ?? 0,
        planning: doc.familyStatus?.planning ?? 0,
      },
      achievedCollection,
      dailyCollections,
    };
  });
}

export async function getAllMovies(): Promise<Movie[]> {
  await connectToDatabase();
  const docs = await MovieModel.find().sort({ releaseDate: 1 }).lean<LeanMovie[]>();
  return hydrateMovies(docs);
}

export async function getMovieById(id: string): Promise<Movie | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }
  await connectToDatabase();
  const doc = await MovieModel.findById(id).lean<LeanMovie | null>();
  if (!doc) return null;
  const [movie] = await hydrateMovies([doc]);
  return movie;
}

export type MovieSortOption =
  | "release-desc"
  | "release-asc"
  | "revenue-desc"
  | "target-desc";

export interface MovieFilterOptions {
  page?: number;
  limit?: number;
  query?: string;
  status?: "all" | MovieReleaseStatus | "ott";
  month?: string;
  language?: string;
  sort?: MovieSortOption;
}

export interface FilteredMoviesResult extends PaginatedResult<Movie> {
  availableMonths: string[];
  totalRevenue: number;
}

export function extractAvailableMonths(movies: Movie[]): string[] {
  const monthSet = new Set<string>();
  for (const m of movies) {
    monthSet.add(getMonthKey(m.releaseDate));
  }
  return [...monthSet].sort((a, b) => b.localeCompare(a));
}

export async function getFilteredMovies(
  options: MovieFilterOptions = {}
): Promise<FilteredMoviesResult> {
  const {
    page = 1,
    limit = 12,
    query = "",
    status = "all",
    month = "all",
    language = "all",
    sort = "release-desc",
  } = options;

  const allMovies = await getAllMovies();
  const availableMonths = extractAvailableMonths(allMovies);
  const now = new Date();
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = allMovies.filter((movie) => {
    if (status === "ott") {
      if (!movie.ottProviders.some((p) => p.type === "stream")) return false;
    } else if (status !== "all") {
      const movieStatus = getMovieReleaseStatus(movie.releaseDate, now).status;
      if (movieStatus !== status) return false;
    }

    if (month && month !== "all") {
      if (getMonthKey(movie.releaseDate) !== month) return false;
    }

    if (language && language !== "all") {
      if (movie.language !== language) return false;
    }

    if (normalizedQuery) {
      const haystack = [
        movie.title,
        movie.actor,
        movie.actress,
        movie.director,
        movie.productionHouse,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sort) {
      case "release-asc":
        return a.releaseDate.getTime() - b.releaseDate.getTime();
      case "revenue-desc":
        return (b.achievedCollection ?? -1) - (a.achievedCollection ?? -1);
      case "target-desc":
        return (b.targetCollection ?? -1) - (a.targetCollection ?? -1);
      case "release-desc":
      default:
        return b.releaseDate.getTime() - a.releaseDate.getTime();
    }
  });

  const totalRevenue = sorted.reduce(
    (sum, m) => sum + (m.achievedCollection ?? 0),
    0
  );

  const paginated = paginateArray(sorted, page, limit);

  return {
    ...paginated,
    availableMonths,
    totalRevenue,
  };
}

export interface DirectorFilmography {
  director: { id: string; name: string };
  movies: Movie[];
  totalMovies: number;
  upcomingCount: number;
  releasedCount: number;
  verdictCounts: Record<MovieVerdict, number>;
  hitRatePercent: number | null;
  totalBoxOffice: number;
}

export interface DirectorSummary {
  id: string;
  name: string;
  totalMovies: number;
  upcomingTitles: string[];
  hitRatePercent: number | null;
  totalBoxOffice: number;
}

function summarizeDirectorMovies(movies: Movie[]) {
  const now = new Date();
  const verdictCounts: Record<MovieVerdict, number> = {
    blockbuster: 0,
    "super-hit": 0,
    hit: 0,
    average: 0,
    flop: 0,
  };

  let upcomingCount = 0;
  let releasedCount = 0;
  let ratedCount = 0;
  let successCount = 0;
  let totalBoxOffice = 0;
  const upcomingTitles: string[] = [];

  for (const movie of movies) {
    const { status } = getMovieReleaseStatus(movie.releaseDate, now);
    if (status === "upcoming") {
      upcomingCount += 1;
      upcomingTitles.push(movie.title);
    } else {
      releasedCount += 1;
    }

    totalBoxOffice += movie.achievedCollection ?? 0;

    const verdictKey = getResolvedVerdictKey(
      movie.targetCollection,
      movie.achievedCollection,
      movie.verdict
    );
    if (verdictKey) {
      verdictCounts[verdictKey] += 1;
      ratedCount += 1;
      if (VERDICT_META[verdictKey].isSuccess) {
        successCount += 1;
      }
    }
  }

  const hitRatePercent =
    ratedCount > 0 ? Math.round((successCount / ratedCount) * 100) : null;

  return {
    upcomingCount,
    releasedCount,
    verdictCounts,
    hitRatePercent,
    totalBoxOffice,
    upcomingTitles,
  };
}

export async function getDirectorFilmography(
  directorId: string
): Promise<DirectorFilmography | null> {
  if (!mongoose.Types.ObjectId.isValid(directorId)) {
    return null;
  }

  await connectToDatabase();
  const person = await PersonModel.findById(directorId).lean<{
    _id: { toString(): string };
    name: string;
  } | null>();
  if (!person) {
    return null;
  }

  const docs = await MovieModel.find({ directorId })
    .sort({ releaseDate: -1 })
    .lean<LeanMovie[]>();
  const movies = await hydrateMovies(docs);
  const stats = summarizeDirectorMovies(movies);

  return {
    director: { id: person._id.toString(), name: person.name },
    movies,
    totalMovies: movies.length,
    upcomingCount: stats.upcomingCount,
    releasedCount: stats.releasedCount,
    verdictCounts: stats.verdictCounts,
    hitRatePercent: stats.hitRatePercent,
    totalBoxOffice: stats.totalBoxOffice,
  };
}

export async function getAllDirectorsSummary(): Promise<DirectorSummary[]> {
  const allMovies = await getAllMovies();
  const byDirector = new Map<string, { name: string; movies: Movie[] }>();

  for (const movie of allMovies) {
    if (!movie.directorId || !movie.director) continue;
    const existing = byDirector.get(movie.directorId);
    if (existing) {
      existing.movies.push(movie);
    } else {
      byDirector.set(movie.directorId, {
        name: movie.director,
        movies: [movie],
      });
    }
  }

  const summaries: DirectorSummary[] = [];
  for (const [id, entry] of byDirector.entries()) {
    const stats = summarizeDirectorMovies(entry.movies);
    summaries.push({
      id,
      name: entry.name,
      totalMovies: entry.movies.length,
      upcomingTitles: stats.upcomingTitles,
      hitRatePercent: stats.hitRatePercent,
      totalBoxOffice: stats.totalBoxOffice,
    });
  }

  return summaries.sort(
    (a, b) => b.totalMovies - a.totalMovies || a.name.localeCompare(b.name)
  );
}

export interface EntityFilmography {
  entity: { id: string; name: string };
  movies: Movie[];
  totalMovies: number;
  upcomingCount: number;
  releasedCount: number;
  verdictCounts: Record<MovieVerdict, number>;
  hitRatePercent: number | null;
  totalBoxOffice: number;
}

export async function getPersonProfile(
  personId: string
): Promise<EntityFilmography | null> {
  if (!mongoose.Types.ObjectId.isValid(personId)) return null;
  await connectToDatabase();
  const person = await PersonModel.findById(personId).lean<{
    _id: { toString(): string };
    name: string;
  } | null>();
  if (!person) return null;

  const docs = await MovieModel.find({
    $or: [
      { actorId: personId },
      { actressId: personId },
      { directorId: personId },
      { musicDirectorId: personId },
    ],
  })
    .sort({ releaseDate: -1 })
    .lean<LeanMovie[]>();

  const movies = await hydrateMovies(docs);
  const stats = summarizeDirectorMovies(movies);

  return {
    entity: { id: person._id.toString(), name: person.name },
    movies,
    totalMovies: movies.length,
    upcomingCount: stats.upcomingCount,
    releasedCount: stats.releasedCount,
    verdictCounts: stats.verdictCounts,
    hitRatePercent: stats.hitRatePercent,
    totalBoxOffice: stats.totalBoxOffice,
  };
}

export async function getProductionHouseProfile(
  houseId: string
): Promise<EntityFilmography | null> {
  if (!mongoose.Types.ObjectId.isValid(houseId)) return null;
  await connectToDatabase();
  const house = await ProductionHouseModel.findById(houseId).lean<{
    _id: { toString(): string };
    name: string;
  } | null>();
  if (!house) return null;

  const docs = await MovieModel.find({ productionHouseId: houseId })
    .sort({ releaseDate: -1 })
    .lean<LeanMovie[]>();

  const movies = await hydrateMovies(docs);
  const stats = summarizeDirectorMovies(movies);

  return {
    entity: { id: house._id.toString(), name: house.name },
    movies,
    totalMovies: movies.length,
    upcomingCount: stats.upcomingCount,
    releasedCount: stats.releasedCount,
    verdictCounts: stats.verdictCounts,
    hitRatePercent: stats.hitRatePercent,
    totalBoxOffice: stats.totalBoxOffice,
  };
}
