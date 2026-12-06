/**
 * User & Authentication Types for CineTrack
 */

export type UserRole = "SUPER_ADMIN" | "ADMIN" | "USER";
export type UserStatus = "ACTIVE" | "SUSPENDED";

export interface User {
  _id: string;
  name: string;
  email: string;
  passwordHash?: string;
  role: UserRole;
  status: UserStatus;
  avatarUrl?: string | null;
  lastLoginAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type SafeUser = Omit<User, "passwordHash">;

export interface SessionPayload {
  userId: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  name: string;
  tokenVersion: number;
}
