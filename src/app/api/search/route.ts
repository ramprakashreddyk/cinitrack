import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { MovieModel } from "@/lib/db/models/movie.model";
import { PersonModel } from "@/lib/db/models/person.model";
import { ProductionHouseModel } from "@/lib/db/models/production-house.model";

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) {
    return NextResponse.json({ movies: [], people: [], studios: [] });
  }

  await connectToDatabase();
  const regex = new RegExp(escapeRegex(q), "i");

  const [movies, people, studios] = await Promise.all([
    MovieModel.find({
      $or: [{ title: regex }, { director: regex }, { language: regex }],
    })
      .sort({ releaseDate: -1 })
      .limit(6)
      .select("_id title posterUrl releaseDate language")
      .lean(),
    PersonModel.find({ name: regex })
      .sort({ name: 1 })
      .limit(5)
      .select("_id name photoUrl")
      .lean(),
    ProductionHouseModel.find({ name: regex })
      .sort({ name: 1 })
      .limit(5)
      .select("_id name")
      .lean(),
  ]);

  return NextResponse.json({
    movies: movies.map((m) => ({
      id: String(m._id),
      title: m.title,
      posterUrl: m.posterUrl ?? null,
      releaseDate: m.releaseDate ? new Date(m.releaseDate).toISOString() : null,
      language: m.language ?? null,
    })),
    people: people.map((p) => ({
      id: String(p._id),
      name: p.name,
      photoUrl: p.photoUrl ?? null,
    })),
    studios: studios.map((s) => ({
      id: String(s._id),
      name: s.name,
    })),
  });
}
