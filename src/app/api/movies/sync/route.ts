import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/db/mongodb";
import { MovieModel } from "@/lib/db/models/movie.model";
import {
  resolvePersonId,
  resolveProductionHouseId,
} from "@/lib/entity-resolver";
import { isLoggedIn } from "@/lib/session";
import {
  fetchTmdbMovieFullDetails,
  findBestTmdbMatch,
  getTmdbApiKey,
} from "@/lib/tmdb";

export async function POST() {
  if (!(await isLoggedIn())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!getTmdbApiKey()) {
    return NextResponse.json(
      { error: "TMDB_API_KEY is not configured." },
      { status: 400 }
    );
  }

  await connectToDatabase();

  // Sync movies missing posterUrl, backdropUrl, or ottProviders
  const movies = await MovieModel.find({
    $or: [{ posterUrl: null }, { posterUrl: { $exists: false } }, { backdropUrl: null }],
  })
    .limit(30)
    .lean<
      {
        _id: { toString(): string };
        title: string;
        releaseDate: Date;
        tmdbId?: number | null;
        directorId?: unknown;
        actorId?: unknown;
        actressId?: unknown;
        musicDirectorId?: unknown;
        productionHouseId?: unknown;
        language?: string | null;
      }[]
    >();

  let syncedCount = 0;
  let notFoundCount = 0;

  for (const movie of movies) {
    try {
      const match = movie.tmdbId
        ? await fetchTmdbMovieFullDetails(movie.tmdbId)
        : await findBestTmdbMatch(movie.title, movie.releaseDate);

      if (!match) {
        notFoundCount += 1;
        continue;
      }

      const [directorId, actorId, actressId, musicDirectorId, productionHouseId] =
        await Promise.all([
          !movie.directorId && match.director
            ? resolvePersonId(match.director, match.directorPhotoUrl)
            : Promise.resolve(movie.directorId ?? null),
          !movie.actorId && match.actor
            ? resolvePersonId(match.actor, match.actorPhotoUrl)
            : Promise.resolve(movie.actorId ?? null),
          !movie.actressId && match.actress
            ? resolvePersonId(match.actress, match.actressPhotoUrl)
            : Promise.resolve(movie.actressId ?? null),
          !movie.musicDirectorId && match.musicDirector
            ? resolvePersonId(match.musicDirector, match.musicDirectorPhotoUrl)
            : Promise.resolve(movie.musicDirectorId ?? null),
          !movie.productionHouseId && match.productionHouse
            ? resolveProductionHouseId(match.productionHouse)
            : Promise.resolve(movie.productionHouseId ?? null),
        ]);

      await MovieModel.updateOne(
        { _id: movie._id },
        {
          $set: {
            tmdbId: match.tmdbId,
            posterUrl: match.posterUrl,
            backdropUrl: match.backdropUrl,
            trailerKey: match.trailerKey,
            overview: match.overview || null,
            tagline: match.tagline,
            runtime: match.runtime,
            genres: match.genres,
            certification: match.certification,
            tmdbRating: match.tmdbRating,
            ottProviders: match.ottProviders,
            language: movie.language ?? match.language,
            directorId,
            actorId,
            actressId,
            musicDirectorId,
            productionHouseId,
          },
        }
      );
      syncedCount += 1;
    } catch {
      notFoundCount += 1;
    }
  }

  revalidatePath("/");
  revalidatePath("/movies");
  revalidatePath("/calendar");
  revalidatePath("/leaderboard");
  revalidatePath("/compare");

  return NextResponse.json({
    ok: true,
    totalChecked: movies.length,
    syncedCount,
    notFoundCount,
  });
}
