import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/guards";
import { getMovieStatusCounts } from "@/services/movie.service";
import { apiError } from "@/lib/api-response";

export async function GET() {
  try {
    await requireAdmin();
    const counts = await getMovieStatusCounts();
    return NextResponse.json({ success: true, data: counts });
  } catch {
    return apiError("Failed to fetch movie counts", 500);
  }
}
