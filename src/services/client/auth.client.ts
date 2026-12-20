import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";
import type { LoginInput, RegisterInput } from "@/lib/validations";
import type { SafeUser } from "@/types";

export const authClient = {
  login(payload: LoginInput) {
    return apiRequest<{ user: SafeUser }>(ENDPOINTS.AUTH.LOGIN, {
      method: "POST",
      body: payload,
    });
  },

  register(payload: RegisterInput) {
    return apiRequest<{ user: SafeUser }>(ENDPOINTS.AUTH.REGISTER, {
      method: "POST",
      body: payload,
    });
  },

  logout() {
    return apiRequest<null>(ENDPOINTS.AUTH.LOGOUT, {
      method: "POST",
    });
  },

  getSession() {
    return apiRequest<{ authenticated: boolean; user: SafeUser | null }>(
      ENDPOINTS.AUTH.SESSION
    );
  },
};
