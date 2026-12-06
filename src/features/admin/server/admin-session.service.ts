import "server-only";

import type { Types } from "mongoose";

import { ADMIN_SESSION_DURATION_MS } from "@/features/admin/constants/admin.constants";
import AdminModel from "@/features/admin/models/admin.model";
import AdminSessionModel from "@/features/admin/models/admin-session.model";
import type {
  AdminIdentity,
  CreatedAdminSession,
} from "@/features/admin/types/admin.types";
import {
  generateAdminSessionToken,
  hashAdminSessionToken,
  isValidAdminSessionToken,
} from "@/features/admin/utils/admin-auth.utils";
import { connectToDatabase } from "@/lib/db/connection";
import { connection } from "next/server";

export async function createAdminSession(
  adminId: Types.ObjectId | string,
): Promise<CreatedAdminSession> {
  await connectToDatabase();

  const token = generateAdminSessionToken();
  const expiresAt = new Date(Date.now() + ADMIN_SESSION_DURATION_MS);

  await AdminSessionModel.create({
    adminId,
    tokenHash: hashAdminSessionToken(token),
    expiresAt,
    revokedAt: null,
    lastUsedAt: new Date(),
  });

  return {
    token,
    expiresAt,
  };
}

export async function getAdminFromSessionToken(
  token: string,
): Promise<AdminIdentity | null> {
  await connection();

  if (!isValidAdminSessionToken(token)) {
    return null;
  }

  await connectToDatabase();

  const now = new Date();
  const tokenHash = hashAdminSessionToken(token);

  const session = await AdminSessionModel.findOne({
    tokenHash,
    revokedAt: null,
    expiresAt: { $gt: now },
  }).lean();

  if (!session) {
    return null;
  }

  const admin = await AdminModel.findOne({
    _id: session.adminId,
    isActive: true,
  })
    .select("_id email")
    .lean();

  if (!admin) {
    return null;
  }

  await AdminSessionModel.updateOne(
    {
      _id: session._id,
      revokedAt: null,
      expiresAt: { $gt: now },
    },
    {
      $set: { lastUsedAt: now },
    },
  );

  return {
    id: admin._id.toString(),
    email: admin.email,
  };
}

export async function revokeAdminSession(token: string): Promise<void> {
  if (!isValidAdminSessionToken(token)) {
    return;
  }

  await connectToDatabase();

  await AdminSessionModel.updateOne(
    {
      tokenHash: hashAdminSessionToken(token),
      revokedAt: null,
    },
    {
      $set: { revokedAt: new Date() },
    },
  );
}
