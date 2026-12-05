import "server-only";

import { model, models, Schema } from "mongoose";

import type { AdminRecord } from "@/features/admin/types/admin.types";

const adminSchema = new Schema<AdminRecord>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "admins",
  },
);

const AdminModel = models.Admin || model<AdminRecord>("Admin", adminSchema);

export default AdminModel;
