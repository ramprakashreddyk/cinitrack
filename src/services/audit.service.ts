import { connectToDatabase } from "@/lib/db/mongodb";
import { AuditLogModel } from "@/lib/db/models";
import type { AuditAction, PaginationMeta } from "@/types";

export interface RecordAuditLogInput {
  adminId: string;
  action: AuditAction;
  entityType: string;
  entityId: string;
  details?: Record<string, unknown> | null;
}

export interface ListAuditLogsOptions {
  page?: number;
  limit?: number;
  all?: boolean;
  action?: AuditAction;
  entityType?: string;
}

export async function recordAuditLog(input: RecordAuditLogInput) {
  await connectToDatabase();
  return AuditLogModel.create({
    adminId: input.adminId,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId,
    details: input.details ?? null,
    timestamp: new Date(),
  });
}

export async function listAuditLogs(options: ListAuditLogsOptions = {}) {
  await connectToDatabase();

  const page = Math.max(1, options.page ?? 1);
  const limit = options.all ? 0 : Math.min(100, Math.max(1, options.limit ?? 25));

  const filter: Record<string, unknown> = {};
  if (options.action) filter.action = options.action;
  if (options.entityType?.trim()) filter.entityType = options.entityType.trim();

  let query = AuditLogModel.find(filter)
    .populate("adminId", "name email role")
    .sort({ timestamp: -1, _id: -1 });

  if (!options.all) {
    query = query.skip((page - 1) * limit).limit(limit);
  }

  const [items, total] = await Promise.all([
    query.lean(),
    AuditLogModel.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / (limit || 1)));
  const pagination: PaginationMeta = {
    page,
    limit: options.all ? total : limit,
    total,
    totalPages: options.all ? 1 : totalPages,
    hasNextPage: !options.all && page < totalPages,
    hasPrevPage: !options.all && page > 1,
  };

  return { items, pagination };
}
