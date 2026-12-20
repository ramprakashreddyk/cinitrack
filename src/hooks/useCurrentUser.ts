"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { publicHomeClient } from "@/services/client/public-home.client";
import { ROUTES } from "@/config/routes";
import { toast } from "@/components/ui/toaster";
import type { SafeUser } from "@/types";

export function useCurrentUser() {
  const router = useRouter();
  const [user, setUser] = useState<SafeUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const cancelled = { current: false };
    async function load() {
      try {
        const res = await publicHomeClient.getCurrentUser();
        if (!cancelled.current) setUser(res.user ?? null);
      } catch {
        if (!cancelled.current) setUser(null);
      } finally {
        if (!cancelled.current) setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled.current = true;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await publicHomeClient.logout();
      setUser(null);
      toast.success("Signed out");
      router.push(ROUTES.PUBLIC.HOME);
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
    }
  }, [router]);

  return { user, isLoading, logout };
}
