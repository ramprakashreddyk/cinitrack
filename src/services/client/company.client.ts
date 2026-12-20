import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";
import type { CompanyInput } from "@/lib/validations";
import type { CompanyType, PaginationMeta } from "@/types";

export interface CompanySearchResult {
  items: CompanyRecord[];
  hasMore: boolean;
}

export interface CompanyListResult {
  items: CompanyRecord[];
  pagination: PaginationMeta;
}

export interface CompanyRecord {
  _id: string;
  name: string;
  type: CompanyType;
  countryId: string | { _id: string; code: string; name: string };
  foundedYear?: number | null;
  description?: string | null;
  websiteUrl?: string | null;
  logoUrl?: string | null;
  isActive: boolean;
  referenceCount?: number;
  createdAt?: string;
}

export const companyClient = {
  listAll() {
    return apiRequest<CompanyRecord[]>(`${ENDPOINTS.COMPANIES.BASE}?all=true`);
  },

  search(query: string, type?: CompanyType) {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (type) params.set("type", type);
    return apiRequest<CompanyRecord[]>(
      `${ENDPOINTS.COMPANIES.SEARCH}?${params.toString()}`
    );
  },

  async searchPaged(
    query: string,
    type?: CompanyType,
    page = 1,
    limit = 15
  ): Promise<CompanySearchResult> {
    const sp = new URLSearchParams();
    if (query.trim()) sp.set("q", query.trim());
    if (type) sp.set("type", type);
    sp.set("page", String(page));
    sp.set("limit", String(limit));
    const res = await fetch(`${ENDPOINTS.COMPANIES.SEARCH}?${sp.toString()}`, {
      credentials: "include",
    });
    const parsed = await res.json();
    if (!res.ok || !parsed.success) {
      throw new Error(parsed.error || "Failed to search companies");
    }
    return { items: parsed.data as CompanyRecord[], hasMore: Boolean(parsed.hasMore) };
  },

  async listPaged(params: {
    page?: number;
    limit?: number;
    search?: string;
    type?: CompanyType;
    countryId?: string;
  }): Promise<CompanyListResult> {
    const sp = new URLSearchParams();
    sp.set("page", String(params.page ?? 1));
    sp.set("limit", String(params.limit ?? 20));
    if (params.search?.trim()) sp.set("search", params.search.trim());
    if (params.type) sp.set("type", params.type);
    if (params.countryId) sp.set("countryId", params.countryId);

    const res = await fetch(`${ENDPOINTS.COMPANIES.BASE}?${sp.toString()}`, {
      credentials: "include",
    });
    const parsed = await res.json();
    if (!res.ok || !parsed.success) {
      throw new Error(parsed.error || "Failed to load companies");
    }
    return {
      items: parsed.data as CompanyRecord[],
      pagination: parsed.pagination as PaginationMeta,
    };
  },

  getTypeCounts() {
    return apiRequest<Record<"ALL" | CompanyType, number>>(
      ENDPOINTS.COMPANIES.COUNTS
    );
  },

  create(payload: CompanyInput) {
    return apiRequest<CompanyRecord>(ENDPOINTS.COMPANIES.BASE, {
      method: "POST",
      body: payload,
    });
  },

  update(id: string, payload: Partial<CompanyInput>) {
    return apiRequest<CompanyRecord>(ENDPOINTS.COMPANIES.BY_ID(id), {
      method: "PATCH",
      body: payload,
    });
  },

  delete(id: string) {
    return apiRequest<{ deletedId: string }>(ENDPOINTS.COMPANIES.BY_ID(id), {
      method: "DELETE",
    });
  },
};
