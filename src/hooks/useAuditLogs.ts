"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  userAdminClient,
  type AuditLogRecord,
} from "@/services/client/user-admin.client";
import { HttpClientError } from "@/lib/http/client";
import { toast } from "@/components/ui/toaster";

export type AuditCategoryFilter =
  | "ALL"
  | "CATALOG"
  | "GOVERNANCE"
  | "MODERATION";

function getAuditCategory(
  log: AuditLogRecord
): "CATALOG" | "GOVERNANCE" | "MODERATION" {
  if (log.action === "ROLE_CHANGE" || log.action === "STATUS_CHANGE") {
    return "GOVERNANCE";
  }
  if (log.action === "MODERATE") {
    return "MODERATION";
  }
  return "CATALOG";
}

export function useAuditLogs() {
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<AuditCategoryFilter>("ALL");

  const loadLogs = useCallback(async (cancelledRef?: { current: boolean }) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await userAdminClient.listAuditLogs();
      if (cancelledRef?.current) return;
      setLogs(data);
    } catch (err) {
      if (cancelledRef?.current) return;
      const msg =
        err instanceof HttpClientError
          ? err.message
          : "Failed to load audit logs";
      setError(msg);
      toast.error(msg);
    } finally {
      if (!cancelledRef?.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const cancelledRef = { current: false };
    loadLogs(cancelledRef);
    return () => {
      cancelledRef.current = true;
    };
  }, [loadLogs]);

  const stats = useMemo(() => {
    let admin = 0;
    let superAdmin = 0;
    let moderation = 0;
    let catalog = 0;
    let governance = 0;

    for (const log of logs) {
      const actorRole =
        log.adminId && typeof log.adminId === "object"
          ? log.adminId.role
          : "ADMIN";
      if (actorRole === "SUPER_ADMIN") superAdmin += 1;
      else admin += 1;

      const cat = getAuditCategory(log);
      if (cat === "GOVERNANCE") governance += 1;
      else if (cat === "MODERATION") moderation += 1;
      else catalog += 1;
    }

    return {
      total: logs.length,
      admin,
      superAdmin,
      moderation,
      catalog,
      governance,
    };
  }, [logs]);

  const filteredLogs = useMemo(() => {
    if (category === "ALL") return logs;
    return logs.filter((l) => getAuditCategory(l) === category);
  }, [logs, category]);

  return {
    logs,
    filteredLogs,
    stats,
    isLoading,
    error,
    category,
    setCategory,
    reload: () => loadLogs(),
  };
}
