import { NextResponse, type NextRequest } from "next/server";
import { isLoggedIn } from "@/lib/session";
import {
  fetchTmdbMovieFullDetails,
  getTmdbApiKey,
  searchTmdbMovies,
} from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  if (!(await isLoggedIn())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!getTmdbApiKey()) {
    return NextResponse.json({ configured: false, results: [] });
  }

  const sp = request.nextUrl.searchParams;
  const tmdbIdParam = sp.get("tmdbId");
  if (tmdbIdParam) {
    const tmdbId = Number(tmdbIdParam);
    if (!Number.isFinite(tmdbId)) {
      return NextResponse.json({ error: "Invalid tmdbId" }, { status: 400 });
    }
    try {
      const movie = await fetchTmdbMovieFullDetails(tmdbId);
      return NextResponse.json({ configured: true, movie });
    } catch (err) {
      return NextResponse.json(
        {
          error:
            err instanceof Error ? err.message : "Failed to fetch movie details",
        },
        { status: 502 }
      );
    }
  }

  const q = (sp.get("q") ?? "").trim();
  if (!q) {
    return NextResponse.json({ configured: true, results: [] });
  }

  try {
    const results = await searchTmdbMovies(q);
    return NextResponse.json({ configured: true, results });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "TMDB search failed" },
      { status: 502 }
    );
  }
}
