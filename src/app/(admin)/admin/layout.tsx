import * as React from "react";
import { redirect } from "next/navigation";
import { requireAdmin, AuthGuardError } from "@/lib/auth/guards";
import { AdminShell } from "@/components/admin/admin-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routes";

async function AdminAuthWrapper({ children }: { children: React.ReactNode }) {
  let user;
  try {
    user = await requireAdmin();
  } catch (error) {
    if (error instanceof AuthGuardError && error.statusCode === 401) {
      redirect(ROUTES.AUTH.LOGIN_WITH_RETURN(ROUTES.ADMIN.DASHBOARD));
    }
    redirect(ROUTES.PUBLIC.HOME);
  }

  return <AdminShell user={user}>{children}</AdminShell>;
}

function AdminShellFallback() {
  return (
    <div className="min-h-screen bg-background p-6 space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-9 w-40 rounded-full" />
        <Skeleton className="h-9 w-36 rounded-full" />
      </div>
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-96 w-full rounded-xl" />
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <React.Suspense fallback={<AdminShellFallback />}>
      <AdminAuthWrapper>{children}</AdminAuthWrapper>
    </React.Suspense>
  );
}
