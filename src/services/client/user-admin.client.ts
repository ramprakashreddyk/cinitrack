import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";
import type { AuditAction, UserRole, UserStatus } from "@/types";

export interface AdminUserRecord {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  avatarUrl?: string | null;
  lastLoginAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogRecord {
  _id: string;
  adminId?:
    | {
        _id: string;
        name: string;
        email: string;
        role: UserRole;
      }
    | string
    | null;
  action: AuditAction;
  entityType: string;
  entityId: string;
  details?: Record<string, unknown> | null;
  timestamp: string;
}

export const userAdminClient = {
  listAll() {
    return apiRequest<AdminUserRecord[]>(`${ENDPOINTS.ADMIN.USERS}?all=true`);
  },

  updateRole(id: string, role: UserRole) {
    return apiRequest<AdminUserRecord>(ENDPOINTS.ADMIN.USER_ROLE(id), {
      method: "PATCH",
      body: { role },
    });
  },

  updateStatus(id: string, status: UserStatus) {
    return apiRequest<AdminUserRecord>(ENDPOINTS.ADMIN.USER_STATUS(id), {
      method: "PATCH",
      body: { status },
    });
  },

  listAuditLogs() {
    return apiRequest<AuditLogRecord[]>(
      `${ENDPOINTS.ADMIN.AUDIT_LOGS}?all=true`
    );
  },
};
