import { NextResponse, type NextRequest } from "next/server";
import type { MovieReleaseStatus } from "@/lib/dates";
import { getFilteredMovies, type MovieSortOption } from "@/lib/movies";
import { parsePageParam } from "@/lib/pagination";

const VALID_STATUSES = new Set(["all", "now-showing", "upcoming", "released", "ott"]);
const VALID_SORTS = new Set([
  "release-desc",
  "release-asc",
  "revenue-desc",
  "target-desc",
]);

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const page = parsePageParam(sp.get("page") ?? undefined);
  const limit = Math.min(Math.max(parsePageParam(sp.get("limit") ?? "12"), 1), 100);
  const query = (sp.get("q") ?? "").trim();
  const rawStatus = (sp.get("status") ?? "all").trim();
  const status = (
    VALID_STATUSES.has(rawStatus) ? rawStatus : "all"
  ) as "all" | MovieReleaseStatus | "ott";
  const month = (sp.get("month") ?? "all").trim() || "all";
  const language = (sp.get("language") ?? "all").trim() || "all";
  const rawSort = (sp.get("sort") ?? "release-desc").trim();
  const sort = (
    VALID_SORTS.has(rawSort) ? rawSort : "release-desc"
  ) as MovieSortOption;

  const result = await getFilteredMovies({
    page,
    limit,
    query,
    status,
    month,
    language,
    sort,
  });

  return NextResponse.json(result);
}
