import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/guards";
import { getPersonRoleCounts } from "@/services/person.service";
import { apiError } from "@/lib/api-response";

export async function GET() {
  try {
    await requireAdmin();
    const counts = await getPersonRoleCounts();
    return NextResponse.json({ success: true, data: counts });
  } catch {
    return apiError("Failed to fetch people counts", 500);
  }
}
