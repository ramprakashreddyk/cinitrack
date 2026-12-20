import type { SortOrder } from "mongoose";
import { connectToDatabase } from "@/lib/db/mongodb";
import {
  CompanyModel,
  MovieCreditModel,
  MovieModel,
  MovieReleaseModel,
  PersonModel,
} from "@/lib/db/models";
import type { CatalogQueryInput } from "@/lib/validations";
import type { PaginationMeta } from "@/types";
import { attachKeyCredits } from "@/services/movie.service";

export type CatalogStatusCategory = CatalogQueryInput["status"];
export type CatalogSortOption = CatalogQueryInput["sort"];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildReleaseStatusFilter(
  status: Exclude<CatalogStatusCategory, "all">
): Record<string, unknown> {
  if (status === "now-showing") {
    return {
      $or: [
        { releaseType: "THEATRICAL", releaseStatus: "NOW_SHOWING" },
        { releaseType: "DIGITAL_STREAMING", releaseStatus: "STREAMING_NOW" },
      ],
    };
  }
  if (status === "upcoming") {
    return {
      releaseStatus: { $in: ["PLANNED", "UPCOMING", "SCHEDULED"] },
    };
  }
  return {
    $or: [
      { releaseType: "THEATRICAL", releaseStatus: "ENDED" },
      { releaseType: "DIGITAL_STREAMING", releaseStatus: "DELISTED" },
      { releaseType: "FESTIVAL_PREMIERE", releaseStatus: "CONCLUDED" },
      { releaseType: "PHYSICAL_MEDIA", releaseStatus: "AVAILABLE" },
    ],
  };
}

import { NOW_SHOWING_WINDOW_DAYS } from "@/lib/release-bucket";

function buildGlobalFallbackStatusFilter(
  status: Exclude<CatalogStatusCategory, "all">
): Record<string, unknown> {
  const now = new Date();
  const todayEndUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999)
  );
  const windowStartUtc = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() - NOW_SHOWING_WINDOW_DAYS,
      0,
      0,
      0,
      0
    )
  );

  if (status === "now-showing") {
    return {
      globalReleaseStatus: { $nin: ["POSTPONED", "CANCELLED"] },
      primaryReleaseDate: { $gte: windowStartUtc, $lte: todayEndUtc },
    };
  }
  if (status === "upcoming") {
    return {
      globalReleaseStatus: { $nin: ["POSTPONED", "CANCELLED"] },
      primaryReleaseDate: { $gt: todayEndUtc },
    };
  }
  return {
    globalReleaseStatus: { $nin: ["POSTPONED", "CANCELLED"] },
    primaryReleaseDate: { $lt: windowStartUtc },
  };
}

function buildSort(sort: CatalogSortOption): Record<string, SortOrder> {
  switch (sort) {
    case "oldest":
      return { primaryReleaseDate: 1, _id: 1 };
    case "rating":
      return { averageRating: -1, ratingCount: -1, _id: -1 };
    case "title_asc":
      return { title: 1, _id: 1 };
    case "title_desc":
      return { title: -1, _id: -1 };
    case "collection":
      return { grossCollection: -1, _id: -1 };
    case "newest":
    default:
      return { primaryReleaseDate: -1, _id: -1 };
  }
}

export async function queryMovieCatalog(input: CatalogQueryInput) {
  await connectToDatabase();

  const andClauses: Record<string, unknown>[] = [
    { publicationStatus: "PUBLISHED" },
  ];

  // 1. Territory & Release Status mapping
  if (input.countryId) {
    const relFilter: Record<string, unknown> = { countryId: input.countryId };
    if (input.status !== "all") {
      Object.assign(relFilter, buildReleaseStatusFilter(input.status));
    }
    const territoryMovieIds = await MovieReleaseModel.distinct(
      "movieId",
      relFilter
    );
    andClauses.push({ _id: { $in: territoryMovieIds } });
  } else if (input.status !== "all") {
    const releaseMatchedIds = await MovieReleaseModel.distinct(
      "movieId",
      buildReleaseStatusFilter(input.status)
    );
    andClauses.push({
      $or: [
        { _id: { $in: releaseMatchedIds } },
        buildGlobalFallbackStatusFilter(input.status),
      ],
    });
  }

  // 2. Person & optional Department filter (e.g. Director, Music Director, Actor)
  if (input.personId) {
    const creditFilter: Record<string, unknown> = { personId: input.personId };
    if (input.department) {
      creditFilter.department = input.department;
    }
    const personMovieIds = await MovieCreditModel.distinct(
      "movieId",
      creditFilter
    );
    andClauses.push({ _id: { $in: personMovieIds } });
  }

  // 3. Company filter (Production company or Regional distributor)
  if (input.companyId) {
    const distMovieIds = await MovieReleaseModel.distinct("movieId", {
      distributorId: input.companyId,
    });
    andClauses.push({
      $or: [
        { productionCompanyIds: input.companyId },
        { _id: { $in: distMovieIds } },
      ],
    });
  }

  // 4. Unified Search (Title, Original Title, Talent/Director/Music Director, Production/Distribution Company)
  if (input.search?.trim()) {
    const rx = new RegExp(escapeRegex(input.search.trim()), "i");

    const [matchingPeopleIds, matchingCompanyIds] = await Promise.all([
      PersonModel.find({
        $or: [{ name: rx }, { originalName: rx }],
      }).distinct("_id"),
      CompanyModel.find({ name: rx }).distinct("_id"),
    ]);

    const [creditMovieIds, distMovieIds] = await Promise.all([
      matchingPeopleIds.length > 0
        ? MovieCreditModel.distinct("movieId", {
            personId: { $in: matchingPeopleIds },
          })
        : Promise.resolve([]),
      matchingCompanyIds.length > 0
        ? MovieReleaseModel.distinct("movieId", {
            distributorId: { $in: matchingCompanyIds },
          })
        : Promise.resolve([]),
    ]);

    const searchOr: Record<string, unknown>[] = [
      { title: rx },
      { originalTitle: rx },
    ];
    if (creditMovieIds.length > 0) {
      searchOr.push({ _id: { $in: creditMovieIds } });
    }
    if (matchingCompanyIds.length > 0) {
      searchOr.push({ productionCompanyIds: { $in: matchingCompanyIds } });
    }
    if (distMovieIds.length > 0) {
      searchOr.push({ _id: { $in: distMovieIds } });
    }

    andClauses.push({ $or: searchOr });
  }

  // 5. Direct Facets
  if (input.genres.length > 0) {
    andClauses.push({ genreIds: { $in: input.genres } });
  }
  if (input.industryId) {
    andClauses.push({ filmIndustryId: input.industryId });
  }
  if (input.originalLanguage) {
    andClauses.push({ originalLanguage: input.originalLanguage });
  }
  if (input.productionType) {
    andClauses.push({ productionType: input.productionType });
  }

  // 6. Release Year / Range
  const fromYear = input.year ?? input.yearFrom;
  const toYear = input.year ?? input.yearTo;
  if (fromYear !== undefined || toYear !== undefined) {
    const dateFilter: Record<string, Date> = {};
    if (fromYear !== undefined) {
      dateFilter.$gte = new Date(Date.UTC(fromYear, 0, 1, 0, 0, 0, 0));
    }
    if (toYear !== undefined) {
      dateFilter.$lte = new Date(Date.UTC(toYear, 11, 31, 23, 59, 59, 999));
    }
    andClauses.push({ primaryReleaseDate: dateFilter });
  }

  // 7. Sorting by box-office collection only makes sense for movies with data.
  if (input.sort === "collection") {
    andClauses.push({ grossCollection: { $gt: 0 } });
  }

  const finalFilter =
    andClauses.length === 1 ? andClauses[0] : { $and: andClauses };

  const skip = (input.page - 1) * input.limit;

  const [items, total] = await Promise.all([
    MovieModel.find(finalFilter)
      .populate("originCountryId", "code name")
      .populate("filmIndustryId", "name")
      .populate("genreIds", "name")
      .populate("productionCompanyIds", "name logoUrl")
      .sort(buildSort(input.sort))
      .skip(skip)
      .limit(input.limit)
      .lean(),
    MovieModel.countDocuments(finalFilter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / input.limit));
  const pagination: PaginationMeta = {
    page: input.page,
    limit: input.limit,
    total,
    totalPages,
    hasNextPage: input.page < totalPages,
    hasPrevPage: input.page > 1,
  };

  const enrichedItems = await attachKeyCredits(items);
  return { items: enrichedItems, pagination };
}
