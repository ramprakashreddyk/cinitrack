import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";

export type BucketAccentColor =
  | "AMBER"
  | "EMERALD"
  | "SKY"
  | "VIOLET"
  | "ROSE";

export interface ReleaseBucketRecord {
  _id: string;
  name: string;
  slug: string;
  tagline?: string | null;
  startDate: string;
  endDate: string;
  accentColor: BucketAccentColor;
  isActive: boolean;
  displayOrder: number;
}

export interface CreateReleaseBucketPayload {
  name: string;
  tagline?: string | null;
  startDate: string;
  endDate: string;
  accentColor?: BucketAccentColor;
  isActive?: boolean;
  displayOrder?: number;
}

export const releaseBucketClient = {
  list(activeOnly = false) {
    const qs = activeOnly ? "?active=true" : "";
    return apiRequest<ReleaseBucketRecord[]>(
      `${ENDPOINTS.RELEASE_BUCKETS.BASE}${qs}`
    );
  },

  create(payload: CreateReleaseBucketPayload) {
    return apiRequest<ReleaseBucketRecord>(ENDPOINTS.RELEASE_BUCKETS.BASE, {
      method: "POST",
      body: payload,
    });
  },

  update(id: string, payload: Partial<CreateReleaseBucketPayload>) {
    return apiRequest<ReleaseBucketRecord>(
      ENDPOINTS.RELEASE_BUCKETS.BY_ID(id),
      {
        method: "PATCH",
        body: payload,
      }
    );
  },

  remove(id: string) {
    return apiRequest<{ deleted: true }>(ENDPOINTS.RELEASE_BUCKETS.BY_ID(id), {
      method: "DELETE",
    });
  },
};
