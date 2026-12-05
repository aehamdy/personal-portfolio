import "server-only";

import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

import {
  ADMIN_PASSWORD_MAX_LENGTH,
  ADMIN_PASSWORD_MIN_LENGTH,
  SCRYPT_KEY_LENGTH,
  SCRYPT_OPTIONS,
} from "@/features/admin/constants/admin.constants";

function derivePasswordKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      SCRYPT_KEY_LENGTH,
      SCRYPT_OPTIONS,
      (error, derivedKey) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(derivedKey);
      },
    );
  });
}

export function validateAdminPassword(password: string): boolean {
  return (
    password.length >= ADMIN_PASSWORD_MIN_LENGTH &&
    password.length <= ADMIN_PASSWORD_MAX_LENGTH
  );
}

export async function hashAdminPassword(password: string): Promise<string> {
  if (!validateAdminPassword(password)) {
    throw new Error(
      `Password must be between ${ADMIN_PASSWORD_MIN_LENGTH} and ${ADMIN_PASSWORD_MAX_LENGTH} characters.`,
    );
  }

  const salt = randomBytes(16);
  const derivedKey = await derivePasswordKey(password, salt);

  return [
    "scrypt",
    String(SCRYPT_OPTIONS.N),
    String(SCRYPT_OPTIONS.r),
    String(SCRYPT_OPTIONS.p),
    salt.toString("base64url"),
    derivedKey.toString("base64url"),
  ].join("$");
}

export async function verifyAdminPassword(
  password: string,
  encodedHash: string,
): Promise<boolean> {
  const parts = encodedHash.split("$");

  if (parts.length !== 6 || parts[0] !== "scrypt") {
    return false;
  }

  const [, cost, blockSize, parallelization, saltValue, keyValue] = parts;

  if (
    cost !== String(SCRYPT_OPTIONS.N) ||
    blockSize !== String(SCRYPT_OPTIONS.r) ||
    parallelization !== String(SCRYPT_OPTIONS.p)
  ) {
    return false;
  }

  try {
    const salt = Buffer.from(saltValue, "base64url");
    const expectedKey = Buffer.from(keyValue, "base64url");

    if (salt.length !== 16 || expectedKey.length !== SCRYPT_KEY_LENGTH) {
      return false;
    }

    const actualKey = await derivePasswordKey(password, salt);

    return timingSafeEqual(actualKey, expectedKey);
  } catch {
    return false;
  }
}

export function generateAdminSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashAdminSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function isValidAdminSessionToken(token: string): boolean {
  return /^[A-Za-z0-9_-]{43}$/.test(token);
}

export function normalizeAdminEmail(email: string): string {
  return email.trim().toLowerCase();
}
