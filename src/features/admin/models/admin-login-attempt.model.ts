import "server-only";

import { model, models, Schema } from "mongoose";

interface AdminLoginAttemptRecord {
  _id: string;
  attempts: number;
  expiresAt: Date;
}

const adminLoginAttemptSchema = new Schema<AdminLoginAttemptRecord>(
  {
    _id: {
      type: String,
      required: true,
    },
    attempts: {
      type: Number,
      required: true,
      default: 0,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    versionKey: false,
    collection: "admin_login_attempts",
  },
);

adminLoginAttemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const AdminLoginAttemptModel =
  models.AdminLoginAttempt ||
  model<AdminLoginAttemptRecord>("AdminLoginAttempt", adminLoginAttemptSchema);

export default AdminLoginAttemptModel;
