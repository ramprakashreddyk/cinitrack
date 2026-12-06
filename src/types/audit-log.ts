/**
 * Append-Only Administrative Audit Ledger
 * Immutable records of critical admin mutations
 */

export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "PUBLISH"
  | "UNPUBLISH"
  | "ARCHIVE"
  | "RESTORE"
  | "ROLE_CHANGE"
  | "STATUS_CHANGE"
  | "MODERATE";

export interface AuditLog {
  _id: string;
  adminId: string; // Foreign key referencing User._id
  action: AuditAction;
  entityType: string; // e.g. "Movie", "User", "Review", "MasterData"
  entityId: string;
  details?: Record<string, unknown> | null;
  timestamp: Date;
}
