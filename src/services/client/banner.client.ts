import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";
import type { BannerInput } from "@/lib/validations";

export interface BannerMovieRef {
  _id: string;
  title: string;
  slug: string;
  posterUrl?: string | null;
  bannerUrl?: string | null;
  publicationStatus?: string;
}

export interface BannerRecord {
  _id: string;
  title: string;
  subtitle?: string | null;
  desktopImageUrl: string;
  mobileImageUrl?: string | null;
  movieId?: string | BannerMovieRef | null;
  ctaLabel?: string | null;
  ctaLink?: string | null;
  displayOrder: number;
  isActive: boolean;
  startDate?: string | null;
  endDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export const bannerClient = {
  listAll() {
    return apiRequest<BannerRecord[]>(ENDPOINTS.BANNERS.BASE);
  },

  create(payload: BannerInput) {
    return apiRequest<BannerRecord>(ENDPOINTS.BANNERS.BASE, {
      method: "POST",
      body: payload,
    });
  },

  update(id: string, payload: Partial<BannerInput>) {
    return apiRequest<BannerRecord>(ENDPOINTS.BANNERS.BY_ID(id), {
      method: "PATCH",
      body: payload,
    });
  },

  remove(id: string) {
    return apiRequest<{ deleted: true }>(ENDPOINTS.BANNERS.BY_ID(id), {
      method: "DELETE",
    });
  },

  reorder(orderedIds: string[]) {
    return apiRequest<BannerRecord[]>(ENDPOINTS.BANNERS.REORDER, {
      method: "PATCH",
      body: { orderedIds },
    });
  },
};
