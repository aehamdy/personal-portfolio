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
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, "")
    .trim()
    .slice(0, maxLength);

  return sanitized || null;
}

function isLocalDevelopmentHost(hostname: string) {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");

  return (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host === "0.0.0.0"
  );
}

/**
 * Extracts a safe local pathname without query parameters or fragments.
 */
export function getSafePagePath(
  input: string,
  applicationOrigin: string,
): string | null {
  try {
    if (
      !input ||
      input.length > 8192 ||
      /[\u0000-\u001F\u007F-\u009F\\]/.test(input)
    ) {
      return null;
    }

    const origin = new URL(applicationOrigin).origin;
    const isAbsoluteUrl = /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(input);

    // Accept local absolute paths or absolute URLs.
    // Reject relative and protocol-relative paths.
    if (!isAbsoluteUrl && (!input.startsWith("/") || input.startsWith("//"))) {
      return null;
    }

    const url = new URL(input, origin);

    if (url.origin !== origin || url.pathname.length > 2048) {
      return null;
    }

    return url.pathname;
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
    if (!referrerHeader || referrerHeader.length > 2048) {
      return null;
    }

    try {
      const parsed = new URL(referrerHeader);

      if (!["http:", "https:"].includes(parsed.protocol)) {
        return null;
      }

      const hostname = parsed.hostname.toLowerCase();

      // Preserve local development attribution, even when the
      // referrer and application have the same origin.
      if (isLocalDevelopmentHost(hostname)) {
        return hostname;
      }

      // Ignore normal same-origin navigation.
      if (parsed.origin === request.origin) {
        return null;
      }

      return hostname;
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
    landingPage: getSafePagePath(request.pathname, request.origin),
  };
}
