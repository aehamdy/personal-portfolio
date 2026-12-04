import "server-only";

import { createHash, randomBytes } from "node:crypto";

export type TrafficAttributionData = {
  source: string | null;
  medium: string | null;
  campaign: string | null;
  referrerDomain: string | null;
  landingPage: string | null;
};

// -----------------------------------------------------------------------------
// Identifier utilities
// -----------------------------------------------------------------------------

/**
 * Creates a cryptographically random opaque identifier.
 *
 * The raw value is sent to the browser as an HttpOnly cookie.
 * Only its SHA-256 hash should be persisted in MongoDB.
 */
export function generateAnalyticsToken(): string {
  return randomBytes(32).toString("base64url");
}

/**
 * Hashes an analytics identifier before database storage.
 */
export function hashAnalyticsToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

// -----------------------------------------------------------------------------
// Attribution utilities
// -----------------------------------------------------------------------------

function sanitizeAttributionValue(
  value: string | null,
  maxLength = 150,
): string | null {
  if (!value) return null;

  const sanitized = value
    .trim()
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .slice(0, maxLength);

  return sanitized || null;
}

/**
 * Extracts a safe local pathname without query parameters or fragments.
 */
export function getSafePagePath(
  input: string,
  applicationOrigin: string,
): string | null {
  try {
    const origin = new URL(applicationOrigin).origin;
    const url = new URL(input, origin);

    if (url.origin !== origin) return null;

    return url.pathname.slice(0, 2048);
  } catch {
    return null;
  }
}

/**
 * Extracts acquisition information from a request.
 *
 * Stores only the external referrer's hostname, never its full URL.
 */
export function getTrafficAttribution(
  requestUrl: string,
  referrerHeader: string | null,
): TrafficAttributionData {
  const request = new URL(requestUrl);

  const referrer = (() => {
    if (!referrerHeader) return null;

    try {
      const parsed = new URL(referrerHeader);

      if (
        !["http:", "https:"].includes(parsed.protocol) ||
        parsed.origin === request.origin
      ) {
        return null;
      }

      return parsed.hostname.toLowerCase();
    } catch {
      return null;
    }
  })();

  return {
    source: sanitizeAttributionValue(request.searchParams.get("utm_source")),
    medium: sanitizeAttributionValue(request.searchParams.get("utm_medium")),
    campaign: sanitizeAttributionValue(
      request.searchParams.get("utm_campaign"),
    ),
    referrerDomain: referrer,
    landingPage: request.pathname.slice(0, 2048),
  };
}
