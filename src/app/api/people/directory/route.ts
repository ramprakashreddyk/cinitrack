import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import {
  listPeopleDirectory,
  type PublicPeopleRoleFilter,
} from "@/services/person-details.service";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const roleRaw = sp.get("roleFilter")?.toUpperCase();
    const roleFilter: PublicPeopleRoleFilter =
      roleRaw === "DIRECTORS" || roleRaw === "ACTORS" || roleRaw === "MUSIC"
        ? roleRaw
        : "ALL";
    const search = sp.get("search") ?? undefined;
    const page = Number(sp.get("page") ?? 1) || 1;
    const limit = Number(sp.get("limit") ?? 18) || 18;

    const result = await listPeopleDirectory({
      roleFilter,
      search,
      page,
      limit,
    });

    return apiSuccess(result);
  } catch (err) {
    console.error("[People Directory API Error]", err);
    return apiError("Failed to load directors & talent directory", 500);
  }
}
