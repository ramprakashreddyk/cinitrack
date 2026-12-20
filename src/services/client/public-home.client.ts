import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";
import type { BannerRecord } from "@/services/client/banner.client";
import type { MovieRecord } from "@/services/client/movie.client";
import type { AllMasterDataPayload } from "@/services/client/master-data.client";
import type { SafeUser } from "@/types";

export const publicHomeClient = {
  getActiveBanners() {
    return apiRequest<BannerRecord[]>(ENDPOINTS.BANNERS.ACTIVE);
  },

  getPublishedMovies(limit = 50) {
    return apiRequest<MovieRecord[]>(
      `${ENDPOINTS.MOVIES.BASE}?limit=${limit}`
    );
  },

  getTaxonomy() {
    return apiRequest<AllMasterDataPayload>(ENDPOINTS.MASTER_DATA.ALL);
  },

  getCurrentUser() {
    return apiRequest<{ user: SafeUser }>(ENDPOINTS.AUTH.ME);
  },

  logout() {
    return apiRequest<{ loggedOut: true }>(ENDPOINTS.AUTH.LOGOUT, {
      method: "POST",
    });
  },
};
