import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/guards";
import { getCompanyTypeCounts } from "@/services/company.service";
import { apiError } from "@/lib/api-response";

export async function GET() {
  try {
    await requireAdmin();
    const counts = await getCompanyTypeCounts();
    return NextResponse.json({ success: true, data: counts });
  } catch {
    return apiError("Failed to fetch company counts", 500);
  }
}
