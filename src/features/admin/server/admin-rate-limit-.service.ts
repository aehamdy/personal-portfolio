import "server-only";

import { createHash } from "node:crypto";

import AdminLoginAttemptModel from "@/features/admin/models/admin-login-attempt.model";
import { connectToDatabase } from "@/lib/db/connection";

const WINDOW_DURATION_MS = 15 * 60 * 1000;
const RECORD_RETENTION_MS = 60 * 60 * 1000;

type RateLimitResult = {
  allowed: boolean;
  attempts: number;
  retryAfterSeconds: number;
};

export async function consumeAdminLoginAttempt(
  identifier: string,
  limit: number,
): Promise<RateLimitResult> {
  await connectToDatabase();

  const now = Date.now();
  const windowStart = Math.floor(now / WINDOW_DURATION_MS) * WINDOW_DURATION_MS;
  const windowEnd = windowStart + WINDOW_DURATION_MS;

  const identifierHash = createHash("sha256").update(identifier).digest("hex");

  const bucketId = `${identifierHash}:${windowStart}`;

  const record = await AdminLoginAttemptModel.findOneAndUpdate(
    { _id: bucketId },
    {
      $inc: { attempts: 1 },
      $setOnInsert: {
        expiresAt: new Date(windowEnd + RECORD_RETENTION_MS),
      },
    },
    {
      upsert: true,
      new: true,
    },
  ).lean();

  const attempts = record?.attempts ?? limit + 1;

  return {
    allowed: attempts <= limit,
    attempts,
    retryAfterSeconds: Math.max(1, Math.ceil((windowEnd - now) / 1000)),
  };
}
