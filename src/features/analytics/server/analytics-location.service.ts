import "server-only";

import { ANALYTICS_CONFIG } from "../constants/analytics.constants";
import type { AnalyticsLocation } from "../types/analytics.types";

function sanitizeLocationHeader(value: string | null): string | null {
  if (!value) return null;

  let normalized = value;

  try {
    normalized = decodeURIComponent(value);
  } catch {
    // Keep the original value if URI decoding fails.
  }

  normalized = normalized
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, ANALYTICS_CONFIG.MAX_LOCATION_FIELD_LENGTH);

  if (!normalized || normalized.toLowerCase() === "unknown") {
    return null;
  }

  return normalized;
}

function getCountryCode(value: string | null): string | null {
  const countryCode = sanitizeLocationHeader(value)?.toUpperCase();

  if (!countryCode || !/^[A-Z]{2}$/.test(countryCode)) {
    return null;
  }

  // Cloudflare can use XX when the country is unknown.
  if (countryCode === "XX") {
    return null;
  }

  return countryCode;
}

function getDevelopmentLocation(): AnalyticsLocation | null {
  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  const countryCode = getCountryCode(process.env.ANALYTICS_DEV_COUNTRY ?? null);

  const region = sanitizeLocationHeader(
    process.env.ANALYTICS_DEV_REGION ?? null,
  );

  const city = sanitizeLocationHeader(process.env.ANALYTICS_DEV_CITY ?? null);

  if (!countryCode && !region && !city) {
    return null;
  }

  return { countryCode, region, city };
}

export function getLocationFromRequest(headers: Headers): AnalyticsLocation {
  // Cloudflare headers are preferred when present.
  const cloudflareLocation: AnalyticsLocation = {
    countryCode: getCountryCode(headers.get("cf-ipcountry")),
    region: sanitizeLocationHeader(headers.get("cf-region")),
    city: sanitizeLocationHeader(headers.get("cf-ipcity")),
  };

  // Vercel headers provide a fallback for deployments on Vercel.
  const vercelLocation: AnalyticsLocation = {
    countryCode: getCountryCode(headers.get("x-vercel-ip-country")),
    region: sanitizeLocationHeader(headers.get("x-vercel-ip-country-region")),
    city: sanitizeLocationHeader(headers.get("x-vercel-ip-city")),
  };

  const developmentLocation = getDevelopmentLocation();

  return {
    countryCode:
      cloudflareLocation.countryCode ??
      vercelLocation.countryCode ??
      developmentLocation?.countryCode ??
      null,

    region:
      cloudflareLocation.region ??
      vercelLocation.region ??
      developmentLocation?.region ??
      null,

    city:
      cloudflareLocation.city ??
      vercelLocation.city ??
      developmentLocation?.city ??
      null,
  };
}
