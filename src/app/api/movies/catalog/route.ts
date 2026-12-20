
import { NextRequest, NextResponse } from "next/server";
import { catalogQuerySchema } from "@/lib/validations";
import { apiError, apiValidationError } from "@/lib/api-response";
import { queryMovieCatalog } from "@/services/catalog.service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    const genresRaw =
      searchParams.get("genres") ?? searchParams.get("genre") ?? "";
    const genres = genresRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const parsed = catalogQuerySchema.safeParse({
      page: searchParams.get("page") ?? 1,
      limit: searchParams.get("limit") ?? 20,
      search: searchParams.get("search") || undefined,
      status: searchParams.get("status") || "all",
      genres,
      countryId: searchParams.get("countryId") || undefined,
      industryId: searchParams.get("industryId") || undefined,
      originalLanguage: searchParams.get("originalLanguage") || undefined,
      year: searchParams.get("year") || undefined,
      yearFrom: searchParams.get("yearFrom") || undefined,
      yearTo: searchParams.get("yearTo") || undefined,
      productionType: searchParams.get("productionType") || undefined,
      personId: searchParams.get("personId") || undefined,
      department: searchParams.get("department") || undefined,
      companyId: searchParams.get("companyId") || undefined,
      sort: searchParams.get("sort") || "newest",
    });

    if (!parsed.success) return apiValidationError(parsed.error);

    const { items, pagination } = await queryMovieCatalog(parsed.data);
    return NextResponse.json({ success: true, data: items, pagination });
  } catch (error) {
    console.error("[Catalog API Error]", error);
    return apiError("Failed to query movie catalog", 500);
  }
}
