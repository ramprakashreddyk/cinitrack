import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";
import type { MovieRecord } from "@/services/client/movie.client";
import type { PersonRecord } from "@/services/client/person.client";
import type { CompanyRecord } from "@/services/client/company.client";
import type { CatalogQueryInput } from "@/lib/validations";
import type { PaginationMeta } from "@/types";

export interface CatalogResponse {
  items: MovieRecord[];
  pagination: PaginationMeta;
}

export interface SpotlightSuggestions {
  movies: MovieRecord[];
  people: PersonRecord[];
  companies: CompanyRecord[];
}

export const catalogClient = {
  async query(
    params: Partial<CatalogQueryInput>
  ): Promise<CatalogResponse> {
    const sp = new URLSearchParams();
    if (params.page && params.page > 1) sp.set("page", String(params.page));
    if (params.limit) sp.set("limit", String(params.limit));
    if (params.search?.trim()) sp.set("search", params.search.trim());
    if (params.status && params.status !== "all") sp.set("status", params.status);
    if (params.genres && params.genres.length > 0) {
      sp.set("genres", params.genres.join(","));
    }
    if (params.countryId) sp.set("countryId", params.countryId);
    if (params.industryId) sp.set("industryId", params.industryId);
    if (params.originalLanguage) {
      sp.set("originalLanguage", params.originalLanguage);
    }
    if (params.year) sp.set("year", String(params.year));
    if (params.productionType) sp.set("productionType", params.productionType);
    if (params.personId) sp.set("personId", params.personId);
    if (params.department) sp.set("department", params.department);
    if (params.companyId) sp.set("companyId", params.companyId);
    if (params.sort && params.sort !== "newest") sp.set("sort", params.sort);

    const qs = sp.toString();
    const url = qs
      ? `${ENDPOINTS.MOVIES.CATALOG}?${qs}`
      : ENDPOINTS.MOVIES.CATALOG;

    const res = await fetch(url, { credentials: "include" });
    const parsed = await res.json();
    if (!res.ok || !parsed.success) {
      throw new Error(parsed.error || "Failed to load movie catalog");
    }

    return {
      items: parsed.data as MovieRecord[],
      pagination: parsed.pagination as PaginationMeta,
    };
  },

  async spotlightSearch(q: string): Promise<SpotlightSuggestions> {
    const trimmed = q.trim();
    if (!trimmed) return { movies: [], people: [], companies: [] };

    const [moviesRes, people, companies] = await Promise.all([
      catalogClient
        .query({ search: trimmed, limit: 4, page: 1 })
        .then((r) => r.items)
        .catch(() => [] as MovieRecord[]),
      apiRequest<PersonRecord[]>(
        `${ENDPOINTS.PEOPLE.SEARCH}?q=${encodeURIComponent(trimmed)}`
      ).catch(() => [] as PersonRecord[]),
      apiRequest<CompanyRecord[]>(
        `${ENDPOINTS.COMPANIES.SEARCH}?q=${encodeURIComponent(trimmed)}`
      ).catch(() => [] as CompanyRecord[]),
    ]);

    return {
      movies: moviesRes.slice(0, 4),
      people: people.slice(0, 4),
      companies: companies.slice(0, 4),
    };
  },
};
