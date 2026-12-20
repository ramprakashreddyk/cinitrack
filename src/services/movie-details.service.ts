import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "@/lib/db/mongodb";
import {
  MovieCreditModel,
  MovieModel,
  MovieReleaseModel,
} from "@/lib/db/models";

export class MovieDetailsServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

export async function getMovieDetailsBySlug(slugOrId: string, isAdmin = false) {
  await connectToDatabase();

  const normalized = slugOrId.trim().toLowerCase();
  const filter = isValidObjectId(slugOrId)
    ? { $or: [{ slug: normalized }, { _id: slugOrId }] }
    : { slug: normalized };

  const movie = await MovieModel.findOne(filter)
    .populate("originCountryId", "code name")
    .populate("filmIndustryId", "name")
    .populate("genreIds", "name")
    .populate("productionCompanyIds", "name logoUrl type")
    .lean();

  if (!movie || (!isAdmin && movie.publicationStatus !== "PUBLISHED")) {
    throw new MovieDetailsServiceError("Movie not found", 404);
  }

  const movieId = movie._id;
  const genreObjectIds = (movie.genreIds ?? []).map((g) =>
    typeof g === "object" && g !== null && "_id" in g ? g._id : g
  );
  const originCountryObjId =
    typeof movie.originCountryId === "object" &&
    movie.originCountryId !== null &&
    "_id" in movie.originCountryId
      ? movie.originCountryId._id
      : movie.originCountryId;

  const [credits, releases, similarMovies] = await Promise.all([
    MovieCreditModel.find({ movieId })
      .populate({
        path: "personId",
        select: "name originalName profileImageUrl professions countryId",
        populate: { path: "countryId", select: "code name" },
      })
      .sort({ billingOrder: 1, createdAt: 1, _id: 1 })
      .lean(),
    MovieReleaseModel.find({ movieId })
      .populate("countryId", "code name")
      .populate("distributorId", "name logoUrl")
      .sort({ releaseDate: 1, _id: 1 })
      .lean(),
    MovieModel.find({
      _id: { $ne: movieId },
      publicationStatus: "PUBLISHED",
      $or: [
        ...(genreObjectIds.length > 0
          ? [{ genreIds: { $in: genreObjectIds } }]
          : []),
        ...(originCountryObjId
          ? [{ originCountryId: originCountryObjId }]
          : []),
      ],
    })
      .select(
        "title slug posterUrl primaryReleaseDate runtime averageRating ratingCount originCountryId filmIndustryId globalReleaseStatus"
      )
      .populate("originCountryId", "code name")
      .populate("filmIndustryId", "name")
      .sort({ averageRating: -1, primaryReleaseDate: -1 })
      .limit(8)
      .lean(),
  ]);

  return {
    movie,
    credits,
    releases,
    similarMovies,
  };
}
