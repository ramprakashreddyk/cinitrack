import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";
import type { PersonInput } from "@/lib/validations";
import type { PaginationMeta } from "@/types";
import type { PersonProfession } from "@/types";

export type PersonRoleFilter = "ALL" | "ACTORS" | "DIRECTORS" | "CREW";

export interface PersonSearchResult {
  items: PersonRecord[];
  hasMore: boolean;
}

export interface PersonListResult {
  items: PersonRecord[];
  pagination: PaginationMeta;
}

export interface PersonRecord {
  _id: string;
  name: string;
  originalName?: string | null;
  biography?: string | null;
  dateOfBirth?: string | null;
  countryId: string | { _id: string; code: string; name: string };
  professions: PersonProfession[];
  profileImageUrl?: string | null;
  creditCount?: number;
  createdAt?: string;
}

export const personClient = {
  listAll() {
    return apiRequest<PersonRecord[]>(`${ENDPOINTS.PEOPLE.BASE}?all=true`);
  },

  search(query: string) {
    const q = encodeURIComponent(query.trim());
    return apiRequest<PersonRecord[]>(`${ENDPOINTS.PEOPLE.SEARCH}?q=${q}`);
  },

  async searchPaged(query: string, page = 1, limit = 15): Promise<PersonSearchResult> {
    const sp = new URLSearchParams();
    sp.set("q", query.trim());
    sp.set("page", String(page));
    sp.set("limit", String(limit));
    const res = await fetch(`${ENDPOINTS.PEOPLE.SEARCH}?${sp.toString()}`, {
      credentials: "include",
    });
    const parsed = await res.json();
    if (!res.ok || !parsed.success) {
      throw new Error(parsed.error || "Failed to search people");
    }
    return { items: parsed.data as PersonRecord[], hasMore: Boolean(parsed.hasMore) };
  },

  async listPaged(params: {
    page?: number;
    limit?: number;
    search?: string;
    roleFilter?: PersonRoleFilter;
    countryId?: string;
  }): Promise<PersonListResult> {
    const sp = new URLSearchParams();
    sp.set("page", String(params.page ?? 1));
    sp.set("limit", String(params.limit ?? 20));
    if (params.search?.trim()) sp.set("search", params.search.trim());
    if (params.roleFilter && params.roleFilter !== "ALL") {
      sp.set("roleFilter", params.roleFilter);
    }
    if (params.countryId) sp.set("countryId", params.countryId);

    const res = await fetch(`${ENDPOINTS.PEOPLE.BASE}?${sp.toString()}`, {
      credentials: "include",
    });
    const parsed = await res.json();
    if (!res.ok || !parsed.success) {
      throw new Error(parsed.error || "Failed to load people");
    }
    return {
      items: parsed.data as PersonRecord[],
      pagination: parsed.pagination as PaginationMeta,
    };
  },

  getRoleCounts() {
    return apiRequest<Record<PersonRoleFilter, number>>(ENDPOINTS.PEOPLE.COUNTS);
  },

  create(payload: PersonInput) {
    return apiRequest<PersonRecord>(ENDPOINTS.PEOPLE.BASE, {
      method: "POST",
      body: payload,
    });
  },

  update(id: string, payload: Partial<PersonInput>) {
    return apiRequest<PersonRecord>(ENDPOINTS.PEOPLE.BY_ID(id), {
      method: "PATCH",
      body: payload,
    });
  },

  delete(id: string) {
    return apiRequest<{ deletedId: string }>(ENDPOINTS.PEOPLE.BY_ID(id), {
      method: "DELETE",
    });
  },
};
