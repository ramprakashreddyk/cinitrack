"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  userAdminClient,
  type AdminUserRecord,
} from "@/services/client/user-admin.client";
import { HttpClientError } from "@/lib/http/client";
import { useDebounce } from "@/hooks/use-debounce";
import { toast } from "@/components/ui/toaster";
import type { UserRole, UserStatus } from "@/types";

export type UserFilterKey = "ALL" | UserRole | "SUSPENDED";

export interface PendingUserAction {
  user: AdminUserRecord;
  type: "ROLE" | "STATUS";
  nextRole?: UserRole;
  nextStatus?: UserStatus;
}

export function useUserManagement() {
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  const [filter, setFilter] = useState<UserFilterKey>("ALL");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [pendingAction, setPendingAction] =
    useState<PendingUserAction | null>(null);

  const loadUsers = useCallback(async (cancelledRef?: { current: boolean }) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await userAdminClient.listAll();
      if (cancelledRef?.current) return;
      setUsers(data);
    } catch (err) {
      if (cancelledRef?.current) return;
      const msg =
        err instanceof HttpClientError ? err.message : "Failed to load users";
      setError(msg);
      toast.error(msg);
    } finally {
      if (!cancelledRef?.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const cancelledRef = { current: false };
    loadUsers(cancelledRef);
    return () => {
      cancelledRef.current = true;
    };
  }, [loadUsers]);

  const stats = useMemo(() => {
    let active = 0;
    let suspended = 0;
    let superAdmin = 0;
    let admin = 0;
    let user = 0;

    for (const u of users) {
      if (u.status === "ACTIVE") active += 1;
      else suspended += 1;

      if (u.role === "SUPER_ADMIN") superAdmin += 1;
      else if (u.role === "ADMIN") admin += 1;
      else user += 1;
    }

    return {
      total: users.length,
      active,
      suspended,
      superAdmin,
      admin,
      user,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (filter === "SUSPENDED" && u.status !== "SUSPENDED") return false;
      if (
        (filter === "SUPER_ADMIN" || filter === "ADMIN" || filter === "USER") &&
        u.role !== filter
      ) {
        return false;
      }
      if (q) {
        const nameMatch = u.name.toLowerCase().includes(q);
        const emailMatch = u.email.toLowerCase().includes(q);
        if (!nameMatch && !emailMatch) return false;
      }
      return true;
    });
  }, [users, filter, debouncedSearch]);

  const executePendingAction = useCallback(async () => {
    if (!pendingAction || isMutating) return;
    setIsMutating(true);
    try {
      let updated: AdminUserRecord;
      if (pendingAction.type === "ROLE" && pendingAction.nextRole) {
        updated = await userAdminClient.updateRole(
          pendingAction.user._id,
          pendingAction.nextRole
        );
        toast.success(
          `${updated.name} role updated to ${updated.role}`
        );
      } else if (pendingAction.type === "STATUS" && pendingAction.nextStatus) {
        updated = await userAdminClient.updateStatus(
          pendingAction.user._id,
          pendingAction.nextStatus
        );
        toast.success(
          updated.status === "SUSPENDED"
            ? `${updated.name} suspended`
            : `${updated.name} activated`
        );
      } else {
        return;
      }

      setUsers((prev) =>
        prev.map((u) => (u._id === updated._id ? updated : u))
      );
      setPendingAction(null);
    } catch (err) {
      const msg =
        err instanceof HttpClientError
          ? err.message
          : "Failed to update user account";
      toast.error(msg);
    } finally {
      setIsMutating(false);
    }
  }, [pendingAction, isMutating]);

  return {
    users,
    filteredUsers,
    stats,
    isLoading,
    error,
    isMutating,
    filter,
    setFilter,
    search,
    setSearch,
    pendingAction,
    setPendingAction,
    executePendingAction,
    reload: () => loadUsers(),
  };
}
