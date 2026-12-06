import { connectToDatabase } from "@/lib/db/mongodb";
import { UserModel, type IUserDocument } from "@/lib/db/models";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { signSessionToken, verifySessionToken } from "@/lib/auth/session";
import type { SafeUser } from "@/types";

export class AuthServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function toSafeUser(user: IUserDocument): SafeUser {
  return {
    _id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    avatarUrl: user.avatarUrl ?? null,
    lastLoginAt: user.lastLoginAt ?? null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

/**
 * Public registration: strictly creates USER accounts with ACTIVE status.
 */
export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<{ user: SafeUser; token: string }> {
  await connectToDatabase();

  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await UserModel.findOne({ email: normalizedEmail }).lean();
  if (existing) {
    throw new AuthServiceError("An account with this email already exists", 409);
  }

  const passwordHash = await hashPassword(input.password);
  const created = await UserModel.create({
    name: input.name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: "USER",
    status: "ACTIVE",
    tokenVersion: 0,
  });

  const token = await signSessionToken({
    userId: created._id.toString(),
    email: created.email,
    role: created.role,
    status: created.status,
    name: created.name,
    tokenVersion: created.tokenVersion,
  });

  return {
    user: toSafeUser(created),
    token,
  };
}

/**
 * Authenticates user credentials and verifies ACTIVE status.
 */
export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<{ user: SafeUser; token: string }> {
  await connectToDatabase();

  const normalizedEmail = input.email.trim().toLowerCase();
  const user = await UserModel.findOne({ email: normalizedEmail }).select(
    "+passwordHash"
  );

  if (!user) {
    throw new AuthServiceError("Invalid email or password", 401);
  }

  const isPasswordValid = await verifyPassword(input.password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AuthServiceError("Invalid email or password", 401);
  }

  if (user.status === "SUSPENDED") {
    throw new AuthServiceError(
      "Your account has been suspended. Please contact an administrator.",
      403
    );
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = await signSessionToken({
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
    status: user.status,
    name: user.name,
    tokenVersion: user.tokenVersion,
  });

  return {
    user: toSafeUser(user),
    token,
  };
}

/**
 * Validates session token against live database record (status & tokenVersion).
 */
export async function getAuthenticatedUser(
  token: string | undefined
): Promise<SafeUser | null> {
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  await connectToDatabase();
  const user = await UserModel.findById(payload.userId);
  if (!user) return null;

  if (user.status !== "ACTIVE") return null;
  if (user.tokenVersion !== payload.tokenVersion) return null;

  return toSafeUser(user);
}

/**
 * Changes password and increments tokenVersion to invalidate all prior sessions.
 */
export async function changeUserPassword(input: {
  userId: string;
  currentPassword: string;
  newPassword: string;
}): Promise<{ user: SafeUser; token: string }> {
  await connectToDatabase();

  const user = await UserModel.findById(input.userId).select("+passwordHash");
  if (!user) {
    throw new AuthServiceError("User not found", 404);
  }

  if (user.status !== "ACTIVE") {
    throw new AuthServiceError("Account is suspended", 403);
  }

  const isCurrentValid = await verifyPassword(
    input.currentPassword,
    user.passwordHash
  );
  if (!isCurrentValid) {
    throw new AuthServiceError("Current password is incorrect", 400);
  }

  user.passwordHash = await hashPassword(input.newPassword);
  user.tokenVersion += 1;
  await user.save();

  const token = await signSessionToken({
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
    status: user.status,
    name: user.name,
    tokenVersion: user.tokenVersion,
  });

  return {
    user: toSafeUser(user),
    token,
  };
}
