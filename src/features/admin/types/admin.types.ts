import type { Types } from "mongoose";

export interface AdminRecord {
  email: string;
  passwordHash: string;
  isActive: boolean;
  lastLoginAt: Date | null;
}

export interface AdminSessionRecord {
  adminId: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  lastUsedAt: Date;
}

export interface AdminIdentity {
  id: string;
  email: string;
}

export interface CreatedAdminSession {
  token: string;
  expiresAt: Date;
}
