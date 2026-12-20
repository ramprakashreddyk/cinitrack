import { connectToDatabase } from "@/lib/db/mongodb";
import { UserModel } from "@/lib/db/models";
import { assertNotLastSuperAdmin } from "@/lib/auth/guards";
import { recordAuditLog } from "@/services/audit.service";
import type { PaginationMeta, UserRole, UserStatus } from "@/types";

export class UserAdminServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface ListUsersOptions {
  page?: number;
  limit?: number;
  all?: boolean;
  search?: string;
  role?: UserRole;
  status?: UserStatus;
}

export async function listUsersAdmin(options: ListUsersOptions = {}) {
  await connectToDatabase();

  const page = Math.max(1, options.page ?? 1);
  const limit = options.all ? 0 : Math.min(100, Math.max(1, options.limit ?? 25));

  const filter: Record<string, unknown> = {};
  if (options.role) filter.role = options.role;
  if (options.status) filter.status = options.status;
  if (options.search?.trim()) {
    const rx = new RegExp(escapeRegex(options.search.trim()), "i");
    filter.$or = [{ name: rx }, { email: rx }];
  }

  let query = UserModel.find(filter)
    .select("-passwordHash")
    .sort({ createdAt: -1, _id: -1 });

  if (!options.all) {
    query = query.skip((page - 1) * limit).limit(limit);
  }

  const [items, total] = await Promise.all([
    query.lean(),
    UserModel.countDocuments(filter),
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

export async function getUserByIdAdmin(id: string) {
  await connectToDatabase();
  const user = await UserModel.findById(id).select("-passwordHash").lean();
  if (!user) {
    throw new UserAdminServiceError("User not found", 404);
  }
  return user;
}

export async function updateUserRoleAdmin(
  targetUserId: string,
  nextRole: UserRole,
  actorAdminId: string
) {
  await connectToDatabase();
  const existing = await UserModel.findById(targetUserId).lean();
  if (!existing) {
    throw new UserAdminServiceError("User not found", 404);
  }

  if (existing.role === "SUPER_ADMIN" && nextRole !== "SUPER_ADMIN") {
    await assertNotLastSuperAdmin(targetUserId);
  }

  const updated = await UserModel.findByIdAndUpdate(
    targetUserId,
    {
      $set: { role: nextRole },
      $inc: { tokenVersion: 1 },
    },
    { new: true, runValidators: true }
  )
    .select("-passwordHash")
    .lean();

  if (!updated) {
    throw new UserAdminServiceError("User not found", 404);
  }

  if (existing.role !== nextRole) {
    await recordAuditLog({
      adminId: actorAdminId,
      action: "ROLE_CHANGE",
      entityType: "USER",
      entityId: targetUserId,
      details: {
        email: existing.email,
        fromRole: existing.role,
        toRole: nextRole,
      },
    });
  }

  return updated;
}

export async function updateUserStatusAdmin(
  targetUserId: string,
  nextStatus: UserStatus,
  actorAdminId: string
) {
  await connectToDatabase();
  const existing = await UserModel.findById(targetUserId).lean();
  if (!existing) {
    throw new UserAdminServiceError("User not found", 404);
  }

  if (existing.role === "SUPER_ADMIN" && nextStatus === "SUSPENDED") {
    await assertNotLastSuperAdmin(targetUserId);
  }

  const updateOp: Record<string, unknown> = {
    $set: { status: nextStatus },
  };
  if (nextStatus === "SUSPENDED") {
    updateOp.$inc = { tokenVersion: 1 };
  }

  const updated = await UserModel.findByIdAndUpdate(targetUserId, updateOp, {
    new: true,
    runValidators: true,
  })
    .select("-passwordHash")
    .lean();

  if (!updated) {
    throw new UserAdminServiceError("User not found", 404);
  }

  if (existing.status !== nextStatus) {
    await recordAuditLog({
      adminId: actorAdminId,
      action: "STATUS_CHANGE",
      entityType: "USER",
      entityId: targetUserId,
      details: {
        email: existing.email,
        fromStatus: existing.status,
        toStatus: nextStatus,
      },
    });
  }

  return updated;
}
