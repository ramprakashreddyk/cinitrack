"use client";

import { useState, useEffect, useCallback } from "react";
import {
  personDetailsClient,
  type PeopleDirectoryItem,
} from "@/services/client/person-details.client";
import { useDebounce } from "@/hooks/use-debounce";
import { HttpClientError } from "@/lib/http/client";
import type { PaginationMeta } from "@/types";

export type DirectoryRoleTab = "ALL" | "DIRECTORS" | "ACTORS" | "MUSIC";

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 18,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

export function usePeopleDirectory() {
  const [items, setItems] = useState<PeopleDirectoryItem[]>([]);
  const [pagination, setPagination] =
    useState<PaginationMeta>(EMPTY_PAGINATION);
  const [roleFilter, setRoleFilterState] = useState<DirectoryRoleTab>("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 250);

  const setRoleFilter = useCallback((next: DirectoryRoleTab) => {
    setRoleFilterState(next);
    setPage(1);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const load = useCallback(
    async (cancelledRef?: { current: boolean }) => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await personDetailsClient.getDirectory({
          roleFilter,
          search: debouncedSearch,
          page,
          limit: 18,
        });
        if (!cancelledRef?.current) {
          setItems(res.items);
          setPagination(res.pagination);
        }
      } catch (err) {
        if (!cancelledRef?.current) {
          setError(
            err instanceof HttpClientError
              ? err.message
              : "Failed to load directors & stars directory"
          );
        }
      } finally {
        if (!cancelledRef?.current) setIsLoading(false);
      }
    },
    [roleFilter, debouncedSearch, page]
  );

  useEffect(() => {
    const cancelled = { current: false };
    load(cancelled);
    return () => {
      cancelled.current = true;
    };
  }, [load]);

  return {
    items,
    pagination,
    roleFilter,
    setRoleFilter,
    search,
    setSearch,
    page,
    setPage,
    isLoading,
    error,
    reload: () => load(),
  };
}
