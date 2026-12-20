"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { movieClient, type MovieRecord } from "@/services/client/movie.client";
import {
  masterDataClient,
  type MasterDataRecord,
} from "@/services/client/master-data.client";
import { HttpClientError } from "@/lib/http/client";
import { useDebounce } from "@/hooks/use-debounce";
import { toast } from "@/components/ui/toaster";
import type { PaginationMeta, PublicationStatus } from "@/types";

export type MovieStatusFilter = "ALL" | PublicationStatus;

export interface MovieInventoryCounts {
  ALL: number;
  PUBLISHED: number;
  DRAFT: number;
  ARCHIVED: number;
}

const EMPTY_COUNTS: MovieInventoryCounts = {
  ALL: 0,
  PUBLISHED: 0,
  DRAFT: 0,
  ARCHIVED: 0,
};

const PAGE_SIZE = 10;

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: PAGE_SIZE,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

export function useMoviesInventory() {
  const [movies, setMovies] = useState<MovieRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(EMPTY_PAGINATION);
  const [counts, setCounts] = useState<MovieInventoryCounts>(EMPTY_COUNTS);
  const [filmIndustries, setFilmIndustries] = useState<MasterDataRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [statusFilter, setStatusFilterState] = useState<MovieStatusFilter>("ALL");
  const [industryFilter, setIndustryFilterState] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 250);

  const setStatusFilter = useCallback((value: MovieStatusFilter) => {
    setStatusFilterState(value);
    setPage(1);
  }, []);

  const setIndustryFilter = useCallback((value: string) => {
    setIndustryFilterState(value);
    setPage(1);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const loadData = useCallback(
    async (cancelledRef?: { current: boolean }) => {
      setIsLoading(true);
      setError(null);
      try {
        const [moviesRes, master, movieCounts] = await Promise.all([
          movieClient.listPaged({
            page,
            limit: PAGE_SIZE,
            search: debouncedSearch,
            publicationStatus:
              statusFilter !== "ALL" ? statusFilter : undefined,
            filmIndustryId: industryFilter,
          }),
          masterDataClient.getAll(false),
          movieClient.getStatusCounts(),
        ]);
        if (cancelledRef?.current) return;
        setMovies(moviesRes.items);
        setPagination(moviesRes.pagination);
        setFilmIndustries(master.filmIndustries);
        setCounts(movieCounts);
      } catch (err) {
        if (cancelledRef?.current) return;
        const msg =
          err instanceof HttpClientError
            ? err.message
            : "Failed to load movies inventory";
        setError(msg);
        toast.error(msg);
      } finally {
        if (!cancelledRef?.current) setIsLoading(false);
      }
    },
    [page, debouncedSearch, statusFilter, industryFilter]
  );

  useEffect(() => {
    const cancelledRef = { current: false };
    loadData(cancelledRef);
    return () => {
      cancelledRef.current = true;
    };
  }, [loadData]);

  const industryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const ind of filmIndustries) {
      map.set(ind._id, ind.name);
    }
    return map;
  }, [filmIndustries]);

  const updateStatus = useCallback(
    async (id: string, publicationStatus: PublicationStatus) => {
      setBusyId(id);
      try {
        const updated = await movieClient.updateStatus(id, publicationStatus);
        setMovies((prev) =>
          prev.map((m) => (m._id === id ? { ...m, ...updated } : m))
        );
        const label =
          publicationStatus === "PUBLISHED"
            ? "Movie published"
            : publicationStatus === "ARCHIVED"
              ? "Movie archived"
              : "Movie moved to draft";
        toast.success(label);
        void loadData();
      } catch (err) {
        const msg =
          err instanceof HttpClientError
            ? err.message
            : "Failed to update movie status";
        toast.error(msg);
      } finally {
        setBusyId(null);
      }
    },
    [loadData]
  );

  const deleteMovie = useCallback(
    async (id: string) => {
      setBusyId(id);
      try {
        await movieClient.remove(id);
        toast.success("Movie deleted");
        void loadData();
      } catch (err) {
        const msg =
          err instanceof HttpClientError
            ? err.message
            : "Failed to delete movie";
        toast.error(msg);
      } finally {
        setBusyId(null);
      }
    },
    [loadData]
  );

  const getIndustryName = useCallback(
    (movie: MovieRecord) => {
      if (!movie.filmIndustryId) return "—";
      if (typeof movie.filmIndustryId === "object") {
        return movie.filmIndustryId.name;
      }
      return industryNameMap.get(movie.filmIndustryId) ?? "—";
    },
    [industryNameMap]
  );

  return {
    movies,
    filteredMovies: movies,
    pagination,
    page,
    setPage,
    counts,
    filmIndustries,
    isLoading,
    error,
    busyId,
    statusFilter,
    setStatusFilter,
    industryFilter,
    setIndustryFilter,
    search,
    setSearch,
    updateStatus,
    deleteMovie,
    getIndustryName,
    reload: () => loadData(),
  };
}
