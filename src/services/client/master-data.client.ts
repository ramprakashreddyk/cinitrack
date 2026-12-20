import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";

export interface MasterDataRecord {
  _id: string;
  name: string;
  code?: string;
  continent?: string;
  type?: "GENRE" | "LANGUAGE" | "CERTIFICATION" | "PRODUCTION_TYPE";
  description?: string | null;
  displayOrder?: number;
  isActive: boolean;
  referenceCount?: number;
  countryId?: string | { _id: string; code: string; name: string } | null;
}

export interface AllMasterDataPayload {
  countries: MasterDataRecord[];
  filmIndustries: MasterDataRecord[];
  genres: MasterDataRecord[];
  languages: MasterDataRecord[];
  certifications: MasterDataRecord[];
  productionTypes: MasterDataRecord[];
}

export const masterDataClient = {
  getAll(includeInactive: boolean = true) {
    const query = includeInactive ? "?includeInactive=true" : "";
    return apiRequest<AllMasterDataPayload>(
      `${ENDPOINTS.MASTER_DATA.ALL}${query}`
    );
  },

  createCountry(payload: Record<string, unknown>) {
    return apiRequest<MasterDataRecord>(ENDPOINTS.MASTER_DATA.COUNTRIES, {
      method: "POST",
      body: payload,
    });
  },

  updateCountry(id: string, payload: Record<string, unknown>) {
    return apiRequest<MasterDataRecord>(
      ENDPOINTS.MASTER_DATA.COUNTRY_BY_ID(id),
      {
        method: "PATCH",
        body: payload,
      }
    );
  },

  deleteCountry(id: string) {
    return apiRequest<{ deletedId: string }>(
      ENDPOINTS.MASTER_DATA.COUNTRY_BY_ID(id),
      {
        method: "DELETE",
      }
    );
  },

  createFilmIndustry(payload: Record<string, unknown>) {
    return apiRequest<MasterDataRecord>(ENDPOINTS.MASTER_DATA.FILM_INDUSTRIES, {
      method: "POST",
      body: payload,
    });
  },

  updateFilmIndustry(id: string, payload: Record<string, unknown>) {
    return apiRequest<MasterDataRecord>(
      ENDPOINTS.MASTER_DATA.FILM_INDUSTRY_BY_ID(id),
      {
        method: "PATCH",
        body: payload,
      }
    );
  },

  deleteFilmIndustry(id: string) {
    return apiRequest<{ deletedId: string }>(
      ENDPOINTS.MASTER_DATA.FILM_INDUSTRY_BY_ID(id),
      {
        method: "DELETE",
      }
    );
  },

  createItem(payload: Record<string, unknown>) {
    return apiRequest<MasterDataRecord>(ENDPOINTS.MASTER_DATA.BASE, {
      method: "POST",
      body: payload,
    });
  },

  updateItem(id: string, payload: Record<string, unknown>) {
    return apiRequest<MasterDataRecord>(ENDPOINTS.MASTER_DATA.BY_ID(id), {
      method: "PATCH",
      body: payload,
    });
  },

  deleteItem(id: string) {
    return apiRequest<{ deletedId: string }>(ENDPOINTS.MASTER_DATA.BY_ID(id), {
      method: "DELETE",
    });
  },
};
