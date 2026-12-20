import { NextRequest } from "next/server";
import { getAllMasterData } from "@/services/master-data.service";
import { apiSuccess, apiError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const includeInactive =
      request.nextUrl.searchParams.get("includeInactive") === "true";
    const data = await getAllMasterData({ includeInactive });
    return apiSuccess(data);
  } catch {
    return apiError("Failed to fetch master data", 500);
  }
}
