export const ADMIN_SESSION_COOKIE = "portfolio-admin-session";

export const ADMIN_SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60;

export const ADMIN_SESSION_DURATION_MS = ADMIN_SESSION_DURATION_SECONDS * 1000;

export const ADMIN_PASSWORD_MIN_LENGTH = 12;
export const ADMIN_PASSWORD_MAX_LENGTH = 128;

export const SCRYPT_KEY_LENGTH = 64;

export const SCRYPT_OPTIONS = {
  N: 32_768,
  r: 8,
  p: 1,
  maxmem: 64 * 1024 * 1024,
} as const;
