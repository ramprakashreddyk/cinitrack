"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/services/client/auth.client";
import { HttpClientError } from "@/lib/http/client";
import { ROUTES } from "@/config/routes";
import { toast } from "@/components/ui/toaster";

export function useLogout() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const logout = useCallback(async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      await authClient.logout();
      toast.success("Signed out successfully.");
      router.push(ROUTES.AUTH.LOGIN);
      router.refresh();
    } catch (err) {
      const message =
        err instanceof HttpClientError ? err.message : "Failed to sign out.";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, router]);

  return { logout, isLoading };
}
