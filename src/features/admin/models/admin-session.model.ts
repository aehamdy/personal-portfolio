import "server-only";

import { model, models, Schema } from "mongoose";

import type { AdminSessionRecord } from "@/features/admin/types/admin.types";

const adminSessionSchema = new Schema<AdminSessionRecord>(
  {
    adminId: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
    lastUsedAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "admin_sessions",
  },
);

adminSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

adminSessionSchema.index({
  adminId: 1,
  revokedAt: 1,
});

const AdminSessionModel =
  models.AdminSession ||
  model<AdminSessionRecord>("AdminSession", adminSessionSchema);

export default AdminSessionModel;
