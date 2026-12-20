import type { Types } from "mongoose";
import { connectToDatabase } from "@/lib/db/mongodb";
import {
  CompanyModel,
  CountryModel,
  FilmIndustryModel,
  MasterDataModel,
  MovieCreditModel,
  MovieModel,
  MovieReleaseModel,
  RatingModel,
  ReviewModel,
  WatchlistModel,
} from "@/lib/db/models";
import type { MovieInput } from "@/lib/validations";
import type {
  GlobalReleaseStatus,
  PaginationMeta,
  PublicationStatus,
} from "@/types";

export class MovieServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function slugify(title: string): string {
  const base = title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return base || "movie";
}

async function generateUniqueSlug(title: string): Promise<string> {
  const base = slugify(title);
  let candidate = base;
  let n = 2;
  while (await MovieModel.exists({ slug: candidate })) {
    candidate = `${base}-${n++}`;
  }
  return candidate;
}

function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    (err as { code?: number }).code === 11000
  );
}

/** Validates every referenced master/company record exists. */
async function assertReferences(
  input: Partial<
    Pick<
      MovieInput,
      | "originCountryId"
      | "filmIndustryId"
      | "genreIds"
      | "productionCompanyIds"
    >
  >
) {
  if (input.originCountryId) {
    if (!(await CountryModel.exists({ _id: input.originCountryId }))) {
      throw new MovieServiceError("Referenced origin country does not exist", 404);
    }
  }
  if (input.filmIndustryId) {
    if (!(await FilmIndustryModel.exists({ _id: input.filmIndustryId }))) {
      throw new MovieServiceError("Referenced film industry does not exist", 404);
    }
  }
  if (input.genreIds) {
    const unique = [...new Set(input.genreIds)];
    const found = await MasterDataModel.countDocuments({
      _id: { $in: unique },
      type: "GENRE",
    });
    if (found !== unique.length) {
      throw new MovieServiceError("One or more genres do not exist", 404);
    }
  }
  if (input.productionCompanyIds && input.productionCompanyIds.length > 0) {
    const unique = [...new Set(input.productionCompanyIds)];
    const found = await CompanyModel.countDocuments({
      _id: { $in: unique },
      type: { $in: ["PRODUCTION", "BOTH"] },
    });
    if (found !== unique.length) {
      throw new MovieServiceError(
        "One or more production companies do not exist or are not production-capable",
        404
      );
    }
  }
}

const POPULATE_FIELDS = [
  { path: "originCountryId", select: "code name" },
  { path: "filmIndustryId", select: "name" },
  { path: "genreIds", select: "name" },
  { path: "productionCompanyIds", select: "name logoUrl" },
] as const;

export interface ListMoviesOptions {
  page?: number;
  limit?: number;
  all?: boolean;
  search?: string;
  publicationStatus?: PublicationStatus;
  globalReleaseStatus?: GlobalReleaseStatus;
  filmIndustryId?: string;
}

async function listMovies(
  options: ListMoviesOptions,
  forcedPublicationStatus?: PublicationStatus
) {
  await connectToDatabase();

  const page = Math.max(1, options.page ?? 1);
  const limit = options.all ? 0 : Math.min(100, Math.max(1, options.limit ?? 20));

  const filter: Record<string, unknown> = {};
  const status = forcedPublicationStatus ?? options.publicationStatus;
  if (status) filter.publicationStatus = status;
  if (options.globalReleaseStatus) {
    filter.globalReleaseStatus = options.globalReleaseStatus;
  }
  if (options.filmIndustryId) {
    filter.filmIndustryId = options.filmIndustryId;
  }
  if (options.search?.trim()) {
    const rx = new RegExp(escapeRegex(options.search.trim()), "i");
    filter.$or = [{ title: rx }, { originalTitle: rx }];
  }

  let query = MovieModel.find(filter)
    .populate("originCountryId", "code name")
    .populate("genreIds", "name")
    .sort({ primaryReleaseDate: -1, _id: -1 });
  if (!options.all) query = query.skip((page - 1) * limit).limit(limit);

  const [items, total] = await Promise.all([
    query.lean(),
    MovieModel.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / (limit || 1)));
  const pagination: PaginationMeta = {
    page,
    limit: options.all ? total : limit,
    total,
    totalPages: options.all ? 1 : totalPages,
    hasNextPage: !options.all && page < totalPages,
    hasPrevPage: !options.all && page > 1,
  };
  return { items, pagination };
}

export function listMoviesAdmin(options: ListMoviesOptions = {}) {
  return listMovies(options);
}

export interface KeyCreditRef {
  _id: string;
  name: string;
  profileImageUrl?: string | null;
}

/**
 * Attaches `director`, `directors`, `leadActor`, and `cast` references to each
 * lean movie doc via two batched credit lookups, so list views can show
 * director avatars and lead cast without N+1 queries.
 */
export async function attachKeyCredits<T extends { _id: Types.ObjectId | string }>(
  items: T[]
): Promise<
  (T & {
    director: KeyCreditRef | null;
    directors: KeyCreditRef[];
    leadActor: KeyCreditRef | null;
    cast: KeyCreditRef[];
  })[]
> {
  if (items.length === 0) return [];
  const ids = items.map((m) => m._id);

  const [directors, leads] = await Promise.all([
    MovieCreditModel.find({ movieId: { $in: ids }, department: "DIRECTING" })
      .sort({ billingOrder: 1 })
      .populate("personId", "name profileImageUrl")
      .lean(),
    MovieCreditModel.find({ movieId: { $in: ids }, department: "ACTING" })
      .sort({ isLead: -1, billingOrder: 1 })
      .populate("personId", "name profileImageUrl")
      .lean(),
  ]);

  function toRef(personId: unknown): KeyCreditRef | null {
    if (!personId || typeof personId !== "object") return null;
    const person = personId as {
      _id: unknown;
      name?: string;
      profileImageUrl?: string | null;
    };
    if (!person.name) return null;
    return {
      _id: String(person._id),
      name: person.name,
      profileImageUrl: person.profileImageUrl ?? null,
    };
  }

  const directorsMap = new Map<string, KeyCreditRef[]>();
  for (const c of directors) {
    const key = String(c.movieId);
    const ref = toRef(c.personId);
    if (!ref) continue;
    const list = directorsMap.get(key) ?? [];
    if (!list.some((d) => d._id === ref._id)) {
      list.push(ref);
      directorsMap.set(key, list);
    }
  }

  const castMap = new Map<string, KeyCreditRef[]>();
  for (const c of leads) {
    const key = String(c.movieId);
    const ref = toRef(c.personId);
    if (!ref) continue;
    const list = castMap.get(key) ?? [];
    if (list.length < 4 && !list.some((a) => a._id === ref._id)) {
      list.push(ref);
      castMap.set(key, list);
    }
  }

  return items.map((m) => {
    const id = String(m._id);
    const dirs = directorsMap.get(id) ?? [];
    const cast = castMap.get(id) ?? [];
    return {
      ...m,
      director: dirs[0] ?? null,
      directors: dirs,
      leadActor: cast[0] ?? null,
      cast,
    };
  });
}

export async function getMovieStatusCounts(): Promise<
  Record<"ALL" | PublicationStatus, number>
> {
  await connectToDatabase();
  const [all, published, draft, archived] = await Promise.all([
    MovieModel.countDocuments({}),
    MovieModel.countDocuments({ publicationStatus: "PUBLISHED" }),
    MovieModel.countDocuments({ publicationStatus: "DRAFT" }),
    MovieModel.countDocuments({ publicationStatus: "ARCHIVED" }),
  ]);
  return { ALL: all, PUBLISHED: published, DRAFT: draft, ARCHIVED: archived };
}

/** Guest / USER view: PUBLISHED movies only, regardless of requested filters. */
export async function listMoviesPublic(options: ListMoviesOptions = {}) {
  const result = await listMovies({ ...options, all: false }, "PUBLISHED");
  const items = await attachKeyCredits(result.items);
  return { items, pagination: result.pagination };
}

export async function getMovieByIdAdmin(id: string) {
  await connectToDatabase();
  let query = MovieModel.findById(id);
  for (const p of POPULATE_FIELDS) query = query.populate(p.path, p.select);
  const movie = await query.lean();
  if (!movie) throw new MovieServiceError("Movie not found", 404);
  return movie;
}

/** Non-admins get 404 for DRAFT / ARCHIVED movies (existence is not leaked). */
export async function getMovieById(id: string, isAdmin: boolean) {
  const movie = await getMovieByIdAdmin(id);
  if (!isAdmin && movie.publicationStatus !== "PUBLISHED") {
    throw new MovieServiceError("Movie not found", 404);
  }
  return movie;
}

export async function createMovie(input: MovieInput) {
  await connectToDatabase();
  await assertReferences(input);

  const data = {
    title: input.title,
    originalTitle: input.originalTitle?.trim() || null,
    tagline: input.tagline?.trim() || null,
    shortDescription: input.shortDescription?.trim() || null,
    synopsis: input.synopsis,
    runtime: input.runtime,
    originCountryId: input.originCountryId,
    filmIndustryId: input.filmIndustryId ?? null,
    originalLanguage: input.originalLanguage,
    availableLanguages: [...new Set(input.availableLanguages)],
    genreIds: [...new Set(input.genreIds)],
    productionCompanyIds: [...new Set(input.productionCompanyIds)],
    productionType: input.productionType,
    posterUrl: input.posterUrl ?? null,
    bannerUrl: input.bannerUrl ?? null,
    galleryUrls: input.galleryUrls,
    trailerUrl: input.trailerUrl ?? null,
    teaserUrl: input.teaserUrl ?? null,
    primaryReleaseDate: input.primaryReleaseDate ?? null,
    globalReleaseStatus: input.globalReleaseStatus,
    publicationStatus: input.publicationStatus,
    festivalBucketId: input.festivalBucketId ?? null,
    budget: input.budget ?? null,
    grossCollection: input.grossCollection ?? null,
    currency: input.currency,
    boxOfficeVerdict: input.boxOfficeVerdict ?? null,
    seoTitle: input.seoTitle?.trim() || null,
    seoDescription: input.seoDescription?.trim() || null,
  };

  // Slug uniqueness is also enforced by a unique index; retry once on a race.
  for (let attempt = 0; attempt < 2; attempt++) {
    const slug = await generateUniqueSlug(input.title);
    try {
      const created = await MovieModel.create({ ...data, slug });
      return getMovieByIdAdmin(created._id.toString());
    } catch (err) {
      if (!isDuplicateKeyError(err) || attempt === 1) throw err;
    }
  }
  throw new MovieServiceError("Could not generate a unique slug", 500);
}

/**
 * Updates core metadata. Slug is stable (URLs don't change on rename) and
 * publication status is only changed through updatePublicationStatus().
 */
export async function updateMovie(
  id: string,
  input: Partial<Omit<MovieInput, "publicationStatus">>
) {
  await connectToDatabase();
  const movie = await MovieModel.findById(id);
  if (!movie) throw new MovieServiceError("Movie not found", 404);

  await assertReferences(input);

  const set: Record<string, unknown> = {};
  const assign = (key: keyof typeof input, value: unknown) => {
    if (input[key] !== undefined) set[key] = value;
  };

  assign("title", input.title);
  assign("originalTitle", input.originalTitle?.trim() || null);
  assign("tagline", input.tagline?.trim() || null);
  assign("shortDescription", input.shortDescription?.trim() || null);
  assign("synopsis", input.synopsis);
  assign("runtime", input.runtime);
  assign("originCountryId", input.originCountryId);
  assign("filmIndustryId", input.filmIndustryId ?? null);
  assign("originalLanguage", input.originalLanguage);
  assign("availableLanguages", input.availableLanguages && [...new Set(input.availableLanguages)]);
  assign("genreIds", input.genreIds && [...new Set(input.genreIds)]);
  assign(
    "productionCompanyIds",
    input.productionCompanyIds && [...new Set(input.productionCompanyIds)]
  );
  assign("productionType", input.productionType);
  assign("posterUrl", input.posterUrl ?? null);
  assign("bannerUrl", input.bannerUrl ?? null);
  assign("galleryUrls", input.galleryUrls);
  assign("trailerUrl", input.trailerUrl ?? null);
  assign("teaserUrl", input.teaserUrl ?? null);
  assign("primaryReleaseDate", input.primaryReleaseDate ?? null);
  assign("globalReleaseStatus", input.globalReleaseStatus);
  assign("festivalBucketId", input.festivalBucketId ?? null);
  assign("budget", input.budget ?? null);
  assign("grossCollection", input.grossCollection ?? null);
  assign("currency", input.currency);
  assign("boxOfficeVerdict", input.boxOfficeVerdict ?? null);
  assign("seoTitle", input.seoTitle?.trim() || null);
  assign("seoDescription", input.seoDescription?.trim() || null);

  movie.set(set);
  await movie.save();
  return getMovieByIdAdmin(id);
}

const ALLOWED_TRANSITIONS: Record<PublicationStatus, PublicationStatus[]> = {
  DRAFT: ["PUBLISHED", "ARCHIVED"],
  PUBLISHED: ["DRAFT", "ARCHIVED"],
  // Restore always lands in DRAFT so nothing goes live without a review.
  ARCHIVED: ["DRAFT"],
};

export async function updatePublicationStatus(
  id: string,
  next: PublicationStatus
) {
  await connectToDatabase();
  const movie = await MovieModel.findById(id);
  if (!movie) throw new MovieServiceError("Movie not found", 404);

  const current = movie.publicationStatus;
  if (current === next) {
    throw new MovieServiceError(`Movie is already ${next}`, 400);
  }
  if (!ALLOWED_TRANSITIONS[current].includes(next)) {
    throw new MovieServiceError(
      current === "ARCHIVED"
        ? "Archived movies must be restored to DRAFT before publishing"
        : `Cannot change publication status from ${current} to ${next}`,
      400
    );
  }

  movie.publicationStatus = next;
  await movie.save();
  return getMovieByIdAdmin(id);
}

export async function deleteMovie(id: string) {
  await connectToDatabase();
  const movie = await MovieModel.findById(id).lean();
  if (!movie) throw new MovieServiceError("Movie not found", 404);

  const [credits, releases, ratings, reviews, watchlists] = await Promise.all([
    MovieCreditModel.countDocuments({ movieId: id }),
    MovieReleaseModel.countDocuments({ movieId: id }),
    RatingModel.countDocuments({ movieId: id }),
    ReviewModel.countDocuments({ movieId: id }),
    WatchlistModel.countDocuments({ movieId: id }),
  ]);

  const deps = [
    credits && `${credits} credit(s)`,
    releases && `${releases} release(s)`,
    ratings && `${ratings} rating(s)`,
    reviews && `${reviews} review(s)`,
    watchlists && `${watchlists} watchlist entr${watchlists === 1 ? "y" : "ies"}`,
  ].filter(Boolean);

  if (deps.length > 0) {
    throw new MovieServiceError(
      `Cannot delete "${movie.title}": it has ${deps.join(", ")}. Archive it instead, or remove the dependencies first.`,
      400
    );
  }

  await MovieModel.deleteOne({ _id: id });
  return { deletedId: id };
}
