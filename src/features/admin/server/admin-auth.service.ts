import "server-only";

import { connectToDatabase } from "@/lib/db/connection";
import AdminModel from "@/features/admin/models/admin.model";
import {
  normalizeAdminEmail,
  verifyAdminPassword,
} from "@/features/admin/utils/admin-auth.utils";
import type { AdminIdentity } from "@/features/admin/types/admin.types";

type AuthenticateAdminInput = {
  email: string;
  password: string;
};

export async function authenticateAdmin({
  email,
  password,
}: AuthenticateAdminInput): Promise<AdminIdentity | null> {
  await connectToDatabase();

  const normalizedEmail = normalizeAdminEmail(email);

  const admin = await AdminModel.findOne({
    email: normalizedEmail,
  }).select("+passwordHash");

  if (!admin || !admin.isActive) {
    return null;
  }

  const passwordIsValid = await verifyAdminPassword(
    password,
    admin.passwordHash,
  );

  if (!passwordIsValid) {
    return null;
  }

  await AdminModel.updateOne(
    { _id: admin._id },
    { $set: { lastLoginAt: new Date() } },
  );

  return {
    id: admin._id.toString(),
    email: admin.email,
  };
}
