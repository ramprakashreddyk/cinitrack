import { AuthGuardError, handleGuardError, requireAdmin } from "@/lib/auth/guards";
import { apiError, apiSuccess } from "@/lib/api-response";
import { getAdminDashboardMetrics } from "@/services/analytics.service";

export async function GET() {
  try {
    await requireAdmin();
    const metrics = await getAdminDashboardMetrics();
    return apiSuccess(metrics);
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    console.error("[Admin Metrics API Error]", error);
    return apiError("Failed to fetch admin metrics", 500);
  }
}
