import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongodb";
import { PersonModel } from "@/lib/db/models/person.model";
import { isLoggedIn } from "@/lib/session";
import { fetchTmdbPersonFilmography, getTmdbApiKey } from "@/lib/tmdb";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isLoggedIn())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!getTmdbApiKey()) {
    return NextResponse.json({
      configured: false,
      error: "TMDB_API_KEY is not configured.",
    });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid person ID" }, { status: 400 });
  }

  const roleParam = request.nextUrl.searchParams.get("role");
  const role =
    roleParam === "director" || roleParam === "cast" ? roleParam : "all";

  await connectToDatabase();
  const person = await PersonModel.findById(id).lean<{
    _id: { toString(): string };
    name: string;
    photoUrl?: string | null;
    bio?: string | null;
    tmdbPersonId?: number | null;
  } | null>();

  if (!person) {
    return NextResponse.json({ error: "Person not found" }, { status: 404 });
  }

  try {
    const result = await fetchTmdbPersonFilmography(person.name, role);
    if (!result) {
      return NextResponse.json({ configured: true, person: null, movies: [] });
    }

    // Persist photoUrl, bio, tmdbPersonId on PersonModel
    await PersonModel.updateOne(
      { _id: person._id },
      {
        $set: {
          photoUrl: result.photoUrl ?? person.photoUrl ?? null,
          bio: result.bio ?? person.bio ?? null,
          tmdbPersonId: result.tmdbPersonId,
        },
      }
    ).catch(() => {});

    return NextResponse.json({
      configured: true,
      person: {
        name: result.name,
        photoUrl: result.photoUrl,
        bio: result.bio,
      },
      movies: result.movies,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to load TMDB filmography",
      },
      { status: 502 }
    );
  }
}
