import { NextRequest } from "next/server";
import { listLatestAnnouncementsPublic } from "@/services/announcement.service";
import { apiSuccess, apiError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const limit = Math.min(
      20,
      Math.max(1, parseInt(url.searchParams.get("limit") ?? "6", 10) || 6)
    );
    const items = await listLatestAnnouncementsPublic(limit);
    return apiSuccess(items);
  } catch {
    return apiError("Failed to fetch latest announcements", 500);
  }
}
