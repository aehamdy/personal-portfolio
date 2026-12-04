export const ANALYTICS_CONFIG = {
  SESSION_TIMEOUT_MS: 30 * 60 * 1000,
  VISITOR_MAX_AGE_DAYS: 180,
  EVENT_RETENTION_DAYS: 180,
  PREFERENCE_MAX_AGE_DAYS: 180,
  CONSENT_POLICY_VERSION: "2.0",

  COOKIES: {
    VISITOR: "__Host-portfolio-visitor",
    SESSION: "__Host-portfolio-session",
    PREFERENCE: "__Host-portfolio-analytics-preference",

    VISITOR_DEV: "portfolio-visitor",
    SESSION_DEV: "portfolio-session",
    PREFERENCE_DEV: "portfolio-analytics-preference",
  },

  MAX_EVENT_BATCH_SIZE: 20,
  MAX_EVENT_BODY_BYTES: 16 * 1024,
  MAX_PAGE_LENGTH: 2048,
  MAX_EVENT_AGE_MS: 24 * 60 * 60 * 1000,

  MAX_SCREEN_DIMENSION: 10000,
  MAX_DEVICE_PIXEL_RATIO: 5,
  MAX_LOCATION_FIELD_LENGTH: 120,
  MAX_BROWSER_VERSION_LENGTH: 40,
} as const;

export const ANALYTICS_LEVELS = ["basic", "full", "disabled"] as const;

export const ANALYTICS_EVENT_NAMES = [
  "page_view",
  "scroll_depth",
  "project_view",
  "project_gallery_interaction",
  "project_share",
  "cta_click",
  "resume_download",
  "contact_page_view",
  "contact_form_submit",
  "social_link_click",
  "external_link_click",
  "web_vital",
] as const;

/**
 * Events collected by Basic Analytics.
 *
 * Basic sessions are temporary and never have a persistent visitor ID.
 */
export const BASIC_ANALYTICS_EVENT_NAMES = [
  "page_view",
  "scroll_depth",
  "resume_download",
  "contact_page_view",
  "contact_form_submit",
] as const;

/**
 * Full Analytics includes all Basic events and additional
 * interaction, attribution, and performance events.
 */
export const FULL_ANALYTICS_EVENT_NAMES = ANALYTICS_EVENT_NAMES;

export const ESSENTIAL_ANALYTICS_EVENT_NAMES = ["page_view"] as const;

export const ANALYTICS_DEVICE_CATEGORIES = [
  "desktop",
  "mobile",
  "tablet",
  "unknown",
] as const;

export const ANALYTICS_WEB_VITAL_NAMES = [
  "CLS",
  "INP",
  "LCP",
  "FCP",
  "TTFB",
] as const;
