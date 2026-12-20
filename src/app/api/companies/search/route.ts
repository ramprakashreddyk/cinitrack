import { NextRequest, NextResponse } from "next/server";
import { searchCompanies } from "@/services/company.service";
import { apiError } from "@/lib/api-response";
import type { CompanyType } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const q = searchParams.get("q") ?? "";
    const type = (searchParams.get("type") || undefined) as
      | CompanyType
      | undefined;
    const limitParam = Number(searchParams.get("limit") ?? 15);
    const limit = Number.isFinite(limitParam)
      ? Math.min(50, Math.max(1, limitParam))
      : 15;
    const pageParam = Number(searchParams.get("page") ?? 1);
    const page = Number.isFinite(pageParam) ? Math.max(1, pageParam) : 1;

    const { items, hasMore } = await searchCompanies(q, type, limit, page);
    return NextResponse.json({ success: true, data: items, hasMore });
  } catch {
    return apiError("Failed to search companies", 500);
  }
}
