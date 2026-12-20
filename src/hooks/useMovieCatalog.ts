"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  catalogClient,
  type SpotlightSuggestions,
} from "@/services/client/catalog.client";
import {
  masterDataClient,
  type AllMasterDataPayload,
} from "@/services/client/master-data.client";
import type { MovieRecord } from "@/services/client/movie.client";
import type {
  CatalogSortOption,
  CatalogStatusCategory,
} from "@/services/catalog.service";
import { useDebounce } from "@/hooks/use-debounce";
import { ROUTES } from "@/config/routes";
import { toast } from "@/components/ui/toaster";
import type {
  MovieDepartment,
  PaginationMeta,
  ProductionType,
} from "@/types";

export interface CatalogFiltersState {
  search: string;
  status: CatalogStatusCategory;
  genres: string[];
  countryId: string;
  industryId: string;
  originalLanguage: string;
  year: string;
  productionType: ProductionType | "";
  personId: string;
  personLabel: string;
  department: MovieDepartment | "";
  companyId: string;
  companyLabel: string;
  sort: CatalogSortOption;
  page: number;
}

function parseFiltersFromSearchParams(
  searchParams: Pick<URLSearchParams, "get">
): CatalogFiltersState {
  const genreParam =
    searchParams.get("genres") ?? searchParams.get("genre") ?? "";
  const statusParam = searchParams.get("status");
  const sortParam = searchParams.get("sort");

  return {
    search: searchParams.get("search") ?? "",
    status:
      statusParam === "now-showing" ||
      statusParam === "upcoming" ||
      statusParam === "released"
        ? statusParam
        : "all",
    genres: genreParam ? genreParam.split(",").filter(Boolean) : [],
    countryId: searchParams.get("countryId") ?? "",
    industryId:
      searchParams.get("industryId") ?? searchParams.get("industry") ?? "",
    originalLanguage: searchParams.get("originalLanguage") ?? "",
    year: searchParams.get("year") ?? "",
    productionType:
      (searchParams.get("productionType") as ProductionType) ?? "",
    personId: searchParams.get("personId") ?? "",
    personLabel: searchParams.get("personName") ?? "",
    department: (searchParams.get("department") as MovieDepartment) ?? "",
    companyId: searchParams.get("companyId") ?? "",
    companyLabel: searchParams.get("companyName") ?? "",
    sort:
      sortParam === "oldest" ||
      sortParam === "rating" ||
      sortParam === "title_asc" ||
      sortParam === "title_desc" ||
      sortParam === "collection"
        ? sortParam
        : "newest",
    page: Math.max(1, Number(searchParams.get("page") ?? 1) || 1),
  };
}

export function useMovieCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchParamsKey = searchParams.toString();

  const [filters, setFilters] = useState<CatalogFiltersState>(() =>
    parseFiltersFromSearchParams(searchParams)
  );

  // Sync external URL navigation (e.g. clicking Now Showing / Upcoming in Navbar)
  useEffect(() => {
    const next = parseFiltersFromSearchParams(new URLSearchParams(searchParamsKey));
    setFilters((prev) => {
      if (
        prev.status === next.status &&
        prev.sort === next.sort &&
        prev.industryId === next.industryId &&
        prev.search === next.search &&
        prev.genres.join(",") === next.genres.join(",") &&
        prev.countryId === next.countryId &&
        prev.companyId === next.companyId &&
        prev.personId === next.personId &&
        prev.page === next.page
      ) {
        return prev;
      }
      return next;
    });
  }, [searchParamsKey]);

  const debouncedSearch = useDebounce(filters.search, 300);

  const [movies, setMovies] = useState<MovieRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 24,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [taxonomy, setTaxonomy] = useState<AllMasterDataPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [suggestions, setSuggestions] = useState<SpotlightSuggestions>({
    movies: [],
    people: [],
    companies: [],
  });
  const [isSearchingSuggestions, setIsSearchingSuggestions] = useState(false);

  // Load taxonomy once
  useEffect(() => {
    const cancelled = { current: false };
    masterDataClient
      .getAll(false)
      .then((data) => {
        if (!cancelled.current) setTaxonomy(data);
      })
      .catch(() => {});
    return () => {
      cancelled.current = true;
    };
  }, []);

  // Sync URL query params cleanly without full page reload
  useEffect(() => {
    const sp = new URLSearchParams();
    if (debouncedSearch.trim()) sp.set("search", debouncedSearch.trim());
    if (filters.status !== "all") sp.set("status", filters.status);
    if (filters.genres.length > 0) sp.set("genres", filters.genres.join(","));
    if (filters.countryId) sp.set("countryId", filters.countryId);
    if (filters.industryId) sp.set("industryId", filters.industryId);
    if (filters.originalLanguage) {
      sp.set("originalLanguage", filters.originalLanguage);
    }
    if (filters.year) sp.set("year", filters.year);
    if (filters.productionType) sp.set("productionType", filters.productionType);
    if (filters.personId) sp.set("personId", filters.personId);
    if (filters.department) sp.set("department", filters.department);
    if (filters.companyId) sp.set("companyId", filters.companyId);
    if (filters.sort !== "newest") sp.set("sort", filters.sort);
    if (filters.page > 1) sp.set("page", String(filters.page));

    const qs = sp.toString();
    const target = qs ? `${ROUTES.PUBLIC.MOVIES}?${qs}` : ROUTES.PUBLIC.MOVIES;
    router.replace(target, { scroll: false });
  }, [
    debouncedSearch,
    filters.status,
    filters.genres,
    filters.countryId,
    filters.industryId,
    filters.originalLanguage,
    filters.year,
    filters.productionType,
    filters.personId,
    filters.department,
    filters.companyId,
    filters.sort,
    filters.page,
    router,
  ]);

  // Query catalog whenever filters change
  const loadCatalog = useCallback(
    async (cancelledRef?: { current: boolean }) => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await catalogClient.query({
          page: filters.page,
          limit: 24,
          search: debouncedSearch || undefined,
          status: filters.status,
          genres: filters.genres,
          countryId: filters.countryId || undefined,
          industryId: filters.industryId || undefined,
          originalLanguage: filters.originalLanguage || undefined,
          year: filters.year ? Number(filters.year) : undefined,
          productionType: filters.productionType || undefined,
          personId: filters.personId || undefined,
          department: filters.department || undefined,
          companyId: filters.companyId || undefined,
          sort: filters.sort,
        });
        if (cancelledRef?.current) return;
        setMovies(res.items);
        setPagination(res.pagination);
      } catch (err) {
        if (cancelledRef?.current) return;
        const msg =
          err instanceof Error ? err.message : "Failed to load catalog";
        setError(msg);
        toast.error(msg);
      } finally {
        if (!cancelledRef?.current) setIsLoading(false);
      }
    },
    [
      filters.page,
      debouncedSearch,
      filters.status,
      filters.genres,
      filters.countryId,
      filters.industryId,
      filters.originalLanguage,
      filters.year,
      filters.productionType,
      filters.personId,
      filters.department,
      filters.companyId,
      filters.sort,
    ]
  );

  useEffect(() => {
    const cancelledRef = { current: false };
    loadCatalog(cancelledRef);
    return () => {
      cancelledRef.current = true;
    };
  }, [loadCatalog]);

  // Spotlight grouped suggestions
  useEffect(() => {
    const q = debouncedSearch.trim();
    if (q.length < 2) {
      setSuggestions({ movies: [], people: [], companies: [] });
      return;
    }
    const cancelled = { current: false };
    setIsSearchingSuggestions(true);
    catalogClient
      .spotlightSearch(q)
      .then((res) => {
        if (!cancelled.current) setSuggestions(res);
      })
      .finally(() => {
        if (!cancelled.current) setIsSearchingSuggestions(false);
      });
    return () => {
      cancelled.current = true;
    };
  }, [debouncedSearch]);

  const updateFilter = useCallback(
    <K extends keyof CatalogFiltersState>(
      key: K,
      value: CatalogFiltersState[K]
    ) => {
      setFilters((prev) => ({
        ...prev,
        [key]: value,
        page: key === "page" ? (value as number) : 1,
      }));
    },
    []
  );

  const toggleGenre = useCallback((genreId: string) => {
    setFilters((prev) => {
      const exists = prev.genres.includes(genreId);
      return {
        ...prev,
        genres: exists
          ? prev.genres.filter((g) => g !== genreId)
          : [...prev.genres, genreId],
        page: 1,
      };
    });
  }, []);

  const clearAll = useCallback(() => {
    setFilters({
      search: "",
      status: "all",
      genres: [],
      countryId: "",
      industryId: "",
      originalLanguage: "",
      year: "",
      productionType: "",
      personId: "",
      personLabel: "",
      department: "",
      companyId: "",
      companyLabel: "",
      sort: "newest",
      page: 1,
    });
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.genres.length > 0) count += filters.genres.length;
    if (filters.countryId) count += 1;
    if (filters.industryId) count += 1;
    if (filters.originalLanguage) count += 1;
    if (filters.year) count += 1;
    if (filters.productionType) count += 1;
    if (filters.personId) count += 1;
    if (filters.companyId) count += 1;
    return count;
  }, [filters]);

  return {
    filters,
    movies,
    pagination,
    taxonomy,
    isLoading,
    error,
    suggestions,
    isSearchingSuggestions,
    activeFilterCount,
    updateFilter,
    toggleGenre,
    clearAll,
    reload: () => loadCatalog(),
  };
}
