import { NextRequest, NextResponse } from "next/server";
import { searchPeople } from "@/services/person.service";
import { apiError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get("q") ?? "";
    const limitParam = Number(request.nextUrl.searchParams.get("limit") ?? 15);
    const limit = Number.isFinite(limitParam)
      ? Math.min(50, Math.max(1, limitParam))
      : 15;
    const pageParam = Number(request.nextUrl.searchParams.get("page") ?? 1);
    const page = Number.isFinite(pageParam) ? Math.max(1, pageParam) : 1;

    const { items, hasMore } = await searchPeople(q, limit, page);
    return NextResponse.json({ success: true, data: items, hasMore });
  } catch {
    return apiError("Failed to search people", 500);
  }
}
