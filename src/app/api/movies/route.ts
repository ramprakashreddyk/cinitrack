import { NextRequest, NextResponse } from "next/server";
import {
  globalReleaseStatusEnum,
  movieSchema,
  paginationQuerySchema,
  publicationStatusEnum,
} from "@/lib/validations";
import { getOptionalUser, requireAdmin } from "@/lib/auth/guards";
import {
  createMovie,
  listMoviesAdmin,
  listMoviesPublic,
} from "@/services/movie.service";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";
import { movieErrorResponse } from "./_errors";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const paging = paginationQuerySchema.safeParse({
      page: searchParams.get("page") ?? 1,
      limit: searchParams.get("limit") ?? 20,
      search: searchParams.get("search") ?? undefined,
    });
    if (!paging.success) return apiValidationError(paging.error);

    const user = await getOptionalUser();
    const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

    const base = {
      page: paging.data.page,
      limit: paging.data.limit,
      search: paging.data.search,
    };

    // Guests / USER accounts: PUBLISHED only; status filters are ignored.
    if (!isAdmin) {
      const { items, pagination } = await listMoviesPublic(base);
      return NextResponse.json({ success: true, data: items, pagination });
    }

    const pubParam = searchParams.get("publicationStatus");
    const relParam = searchParams.get("globalReleaseStatus");
    const pub = pubParam ? publicationStatusEnum.safeParse(pubParam) : null;
    const rel = relParam ? globalReleaseStatusEnum.safeParse(relParam) : null;
    if (pub && !pub.success) return apiError("Invalid publicationStatus", 400);
    if (rel && !rel.success) return apiError("Invalid globalReleaseStatus", 400);
    const filmIndustryId = searchParams.get("filmIndustryId") || undefined;

    const { items, pagination } = await listMoviesAdmin({
      ...base,
      all: searchParams.get("all") === "true",
      publicationStatus: pub?.data,
      globalReleaseStatus: rel?.data,
      filmIndustryId,
    });
    return NextResponse.json({ success: true, data: items, pagination });
  } catch (error) {
    return movieErrorResponse(error, "Failed to fetch movies");
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body", 400);

    const parsed = movieSchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const created = await createMovie(parsed.data);
    return apiSuccess(created, "Movie created successfully", 201);
  } catch (error) {
    return movieErrorResponse(error, "Failed to create movie");
  }
}
