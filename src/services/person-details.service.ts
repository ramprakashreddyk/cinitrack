import { connectToDatabase } from "@/lib/db/mongodb";
import { MovieCreditModel, MovieModel, PersonModel } from "@/lib/db/models";
import { createMovie } from "@/services/movie.service";
import { addMovieCredit } from "@/services/movie-credit.service";
import type { BoxOfficeVerdict, MovieDepartment } from "@/types";

export class PersonDetailsServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

export interface PopulatedCreditMovie {
  _id: unknown;
  title: string;
  slug: string;
  posterUrl?: string | null;
  primaryReleaseDate?: Date | string;
  runtime?: number;
  averageRating?: number;
  ratingCount?: number;
  publicationStatus: string;
  globalReleaseStatus?: string;
  budget?: number | null;
  grossCollection?: number | null;
  currency?: string | null;
  boxOfficeVerdict?: BoxOfficeVerdict | null;
  originCountryId?: { _id: unknown; code: string; name: string } | null;
  filmIndustryId?: { _id: unknown; name: string } | null;
}

export interface FilmographyCreditItem {
  _id: unknown;
  department: MovieDepartment;
  role: string;
  characterName?: string | null;
  isLead: boolean;
  movie: PopulatedCreditMovie;
}

export interface GroupedFilmography {
  acting: FilmographyCreditItem[];
  directing: FilmographyCreditItem[];
  music: FilmographyCreditItem[];
  writing: FilmographyCreditItem[];
  production: FilmographyCreditItem[];
  crew: FilmographyCreditItem[];
}

export interface VerdictStats {
  BLOCKBUSTER: number;
  SUPER_HIT: number;
  HIT: number;
  AVERAGE: number;
  FLOP: number;
  UNRATED: number;
  successRate: number | null;
  hitStreak: number;
}

export interface CollaboratorSummary {
  _id: string;
  name: string;
  professions: string[];
  filmCount: number;
}

function computeVerdictStats(credits: FilmographyCreditItem[]): VerdictStats {
  const counts: VerdictStats = {
    BLOCKBUSTER: 0,
    SUPER_HIT: 0,
    HIT: 0,
    AVERAGE: 0,
    FLOP: 0,
    UNRATED: 0,
    successRate: null,
    hitStreak: 0,
  };

  const seenMovies = new Set<string>();
  const orderedVerdicts: (BoxOfficeVerdict | null | undefined)[] = [];

  for (const item of credits) {
    const mid = String(item.movie._id);
    if (seenMovies.has(mid)) continue;
    seenMovies.add(mid);

    const v = item.movie.boxOfficeVerdict;
    orderedVerdicts.push(v);
    if (v === "BLOCKBUSTER") counts.BLOCKBUSTER++;
    else if (v === "SUPER_HIT") counts.SUPER_HIT++;
    else if (v === "HIT") counts.HIT++;
    else if (v === "AVERAGE") counts.AVERAGE++;
    else if (v === "FLOP") counts.FLOP++;
    else counts.UNRATED++;
  }

  const verdictedTotal =
    counts.BLOCKBUSTER +
    counts.SUPER_HIT +
    counts.HIT +
    counts.AVERAGE +
    counts.FLOP;

  if (verdictedTotal > 0) {
    const hits = counts.BLOCKBUSTER + counts.SUPER_HIT + counts.HIT;
    counts.successRate = Math.round((hits / verdictedTotal) * 100);
  }

  // Consecutive hits from most recent verdicted films
  for (const v of orderedVerdicts) {
    if (!v) continue;
    if (v === "BLOCKBUSTER" || v === "SUPER_HIT" || v === "HIT") {
      counts.hitStreak++;
    } else {
      break;
    }
  }

  return counts;
}

export async function getPersonFilmography(personId: string) {
  await connectToDatabase();

  const person = await PersonModel.findById(personId)
    .populate("countryId", "code name")
    .lean();

  if (!person) {
    throw new PersonDetailsServiceError("Person not found", 404);
  }

  const rawCredits = await MovieCreditModel.find({ personId })
    .populate({
      path: "movieId",
      select:
        "title slug posterUrl primaryReleaseDate runtime averageRating ratingCount publicationStatus globalReleaseStatus budget grossCollection currency boxOfficeVerdict originCountryId filmIndustryId",
      populate: [
        { path: "originCountryId", select: "code name" },
        { path: "filmIndustryId", select: "name" },
      ],
    })
    .lean();

  // Strictly exclude non-published movies (DRAFT / ARCHIVED)
  const publishedCredits: FilmographyCreditItem[] = [];
  for (const c of rawCredits) {
    const movie = c.movieId as unknown as PopulatedCreditMovie | null;
    if (!movie || movie.publicationStatus !== "PUBLISHED") continue;
    publishedCredits.push({
      _id: c._id,
      department: c.department,
      role: c.role,
      characterName: c.characterName ?? null,
      isLead: Boolean(c.isLead),
      movie,
    });
  }

  // Sort chronologically by release date descending
  publishedCredits.sort((a, b) => {
    const ta = a.movie.primaryReleaseDate
      ? new Date(a.movie.primaryReleaseDate).getTime()
      : 0;
    const tb = b.movie.primaryReleaseDate
      ? new Date(b.movie.primaryReleaseDate).getTime()
      : 0;
    return tb - ta;
  });

  const grouped: GroupedFilmography = {
    acting: [],
    directing: [],
    music: [],
    writing: [],
    production: [],
    crew: [],
  };

  const uniqueMovieIds = new Set<string>();
  const industries = new Set<string>();

  for (const item of publishedCredits) {
    uniqueMovieIds.add(String(item.movie._id));
    if (item.movie.filmIndustryId?.name) {
      industries.add(item.movie.filmIndustryId.name);
    }

    switch (item.department) {
      case "ACTING":
        grouped.acting.push(item);
        break;
      case "DIRECTING":
        grouped.directing.push(item);
        break;
      case "MUSIC":
        grouped.music.push(item);
        break;
      case "WRITING":
        grouped.writing.push(item);
        break;
      case "PRODUCTION":
        grouped.production.push(item);
        break;
      case "CAMERA":
      case "EDITING":
      case "CREW":
      default:
        grouped.crew.push(item);
        break;
    }
  }

  const verdictStats = computeVerdictStats(publishedCredits);

  // Top frequent collaborators across published movies
  const collaborators: CollaboratorSummary[] = [];
  if (uniqueMovieIds.size > 0) {
    const coCredits = await MovieCreditModel.find({
      movieId: { $in: Array.from(uniqueMovieIds) },
      personId: { $ne: personId },
    })
      .populate("personId", "name professions")
      .lean();

    const collabMap = new Map<
      string,
      { name: string; professions: string[]; movieIds: Set<string> }
    >();
    for (const cc of coCredits) {
      const p = cc.personId as unknown as {
        _id: unknown;
        name: string;
        professions?: string[];
      } | null;
      if (!p) continue;
      const pid = String(p._id);
      const entry = collabMap.get(pid) ?? {
        name: p.name,
        professions: p.professions ?? [],
        movieIds: new Set<string>(),
      };
      entry.movieIds.add(String(cc.movieId));
      collabMap.set(pid, entry);
    }

    for (const [pid, val] of collabMap.entries()) {
      collaborators.push({
        _id: pid,
        name: val.name,
        professions: val.professions,
        filmCount: val.movieIds.size,
      });
    }
    collaborators.sort((a, b) => b.filmCount - a.filmCount);
  }

  return {
    person,
    credits: publishedCredits,
    grouped,
    stats: {
      totalCredits: publishedCredits.length,
      totalMovies: uniqueMovieIds.size,
      industries: Array.from(industries),
    },
    verdictStats,
    collaborators: collaborators.slice(0, 4),
  };
}

export type PublicPeopleRoleFilter = "ALL" | "DIRECTORS" | "ACTORS" | "MUSIC";

export async function listPeopleDirectory(options?: {
  roleFilter?: PublicPeopleRoleFilter;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectToDatabase();

  const page = Math.max(1, options?.page ?? 1);
  const limit = Math.min(48, Math.max(1, options?.limit ?? 18));
  const filter: Record<string, unknown> = {};

  if (options?.roleFilter === "DIRECTORS") {
    filter.professions = "DIRECTOR";
  } else if (options?.roleFilter === "ACTORS") {
    filter.professions = { $in: ["ACTOR", "ACTRESS"] };
  } else if (options?.roleFilter === "MUSIC") {
    filter.professions = "MUSIC_DIRECTOR";
  }

  if (options?.search?.trim()) {
    const escaped = options.search
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const rx = new RegExp(escaped, "i");
    filter.$or = [{ name: rx }, { originalName: rx }];
  }

  const [people, total] = await Promise.all([
    PersonModel.find(filter)
      .populate("countryId", "code name")
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    PersonModel.countDocuments(filter),
  ]);

  const personIds = people.map((p) => p._id);

  // Aggregate published movie verdict counts per person
  const creditRows =
    personIds.length > 0
      ? await MovieCreditModel.find({ personId: { $in: personIds } })
          .populate({
            path: "movieId",
            select: "publicationStatus boxOfficeVerdict",
          })
          .lean()
      : [];

  const statsByPerson = new Map<
    string,
    {
      movieIds: Set<string>;
      verdicts: {
        BLOCKBUSTER: number;
        SUPER_HIT: number;
        HIT: number;
        AVERAGE: number;
        FLOP: number;
      };
    }
  >();

  for (const row of creditRows) {
    const pid = String(row.personId);
    const m = row.movieId as unknown as {
      _id: unknown;
      publicationStatus?: string;
      boxOfficeVerdict?: BoxOfficeVerdict | null;
    } | null;
    if (!m || m.publicationStatus !== "PUBLISHED") continue;

    const bucket = statsByPerson.get(pid) ?? {
      movieIds: new Set<string>(),
      verdicts: {
        BLOCKBUSTER: 0,
        SUPER_HIT: 0,
        HIT: 0,
        AVERAGE: 0,
        FLOP: 0,
      },
    };
    const mid = String(m._id);
    if (!bucket.movieIds.has(mid)) {
      bucket.movieIds.add(mid);
      const v = m.boxOfficeVerdict;
      if (v && v in bucket.verdicts) {
        bucket.verdicts[v]++;
      }
    }
    statsByPerson.set(pid, bucket);
  }

  const items = people.map((p) => {
    const s = statsByPerson.get(String(p._id));
    return {
      ...p,
      filmCount: s?.movieIds.size ?? 0,
      verdicts: s?.verdicts ?? {
        BLOCKBUSTER: 0,
        SUPER_HIT: 0,
        HIT: 0,
        AVERAGE: 0,
        FLOP: 0,
      },
    };
  });

  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

/** Admin view: returns ALL credits (including DRAFT/ARCHIVED) for a person. */
export async function getAdminPersonFilmography(personId: string) {
  await connectToDatabase();
  const person = await PersonModel.findById(personId).lean();
  if (!person) {
    throw new PersonDetailsServiceError("Person not found", 404);
  }

  const rawCredits = await MovieCreditModel.find({ personId })
    .populate({
      path: "movieId",
      select:
        "title slug primaryReleaseDate publicationStatus globalReleaseStatus budget grossCollection currency boxOfficeVerdict filmIndustryId",
      populate: { path: "filmIndustryId", select: "name" },
    })
    .lean();

  const items = rawCredits
    .filter((c) => Boolean(c.movieId))
    .sort((a, b) => {
      const ma = a.movieId as unknown as { primaryReleaseDate?: Date };
      const mb = b.movieId as unknown as { primaryReleaseDate?: Date };
      const ta = ma?.primaryReleaseDate
        ? new Date(ma.primaryReleaseDate).getTime()
        : 0;
      const tb = mb?.primaryReleaseDate
        ? new Date(mb.primaryReleaseDate).getTime()
        : 0;
      return tb - ta;
    });

  return { person, credits: items };
}

export interface AddFilmographyEntryInput {
  mode: "LINK_EXISTING" | "QUICK_CREATE";
  movieId?: string;
  department: MovieDepartment;
  role: string;
  characterName?: string | null;
  isLead?: boolean;
  // Quick-create fields
  title?: string;
  primaryReleaseDate?: string | null;
  originCountryId?: string;
  filmIndustryId?: string | null;
  originalLanguage?: string;
  genreIds?: string[];
  runtime?: number;
  synopsis?: string;
  currency?: string;
  budget?: number | null;
  grossCollection?: number | null;
  boxOfficeVerdict?: BoxOfficeVerdict | null;
}

export async function addPersonFilmographyEntry(
  personId: string,
  input: AddFilmographyEntryInput
) {
  await connectToDatabase();
  const person = await PersonModel.findById(personId).lean();
  if (!person) {
    throw new PersonDetailsServiceError("Person not found", 404);
  }

  let targetMovieId = input.movieId;

  if (input.mode === "QUICK_CREATE") {
    if (!input.title?.trim()) {
      throw new PersonDetailsServiceError("Movie title is required", 400);
    }
    if (!input.originCountryId) {
      throw new PersonDetailsServiceError("Origin country is required", 400);
    }
    if (!input.genreIds || input.genreIds.length === 0) {
      throw new PersonDetailsServiceError(
        "At least one genre is required",
        400
      );
    }

    const releaseDate = input.primaryReleaseDate
      ? new Date(input.primaryReleaseDate)
      : null;
    const isFuture = releaseDate ? releaseDate.getTime() > Date.now() : false;

    const createdMovie = await createMovie({
      title: input.title.trim(),
      synopsis:
        input.synopsis?.trim() ||
        `${input.title.trim()} featuring ${person.name} (${input.role}).`,
      runtime: input.runtime && input.runtime > 0 ? input.runtime : 140,
      originCountryId: input.originCountryId,
      filmIndustryId: input.filmIndustryId || null,
      originalLanguage: (input.originalLanguage || "te").toLowerCase(),
      availableLanguages: [(input.originalLanguage || "te").toLowerCase()],
      genreIds: input.genreIds,
      productionCompanyIds: [],
      productionType: "THEATRICAL",
      galleryUrls: [],
      primaryReleaseDate: releaseDate,
      globalReleaseStatus: isFuture ? "UPCOMING" : "RELEASED",
      publicationStatus: "PUBLISHED",
      budget: input.budget ?? null,
      grossCollection: input.grossCollection ?? null,
      currency: (input.currency || "INR").toUpperCase(),
      boxOfficeVerdict: input.boxOfficeVerdict ?? null,
    });

    targetMovieId = String(createdMovie._id);
  }

  if (!targetMovieId) {
    throw new PersonDetailsServiceError("Movie selection is required", 400);
  }

  const movieExists = await MovieModel.exists({ _id: targetMovieId });
  if (!movieExists) {
    throw new PersonDetailsServiceError("Selected movie not found", 404);
  }

  const credit = await addMovieCredit(targetMovieId, {
    personId,
    department: input.department,
    role: input.role.trim() || input.department,
    characterName: input.characterName?.trim() || null,
    isLead: Boolean(input.isLead),
    billingOrder: 0,
  });

  return credit;
}
