import { z } from "zod";

import {
  ANALYTICS_DEVICE_CATEGORIES,
  ANALYTICS_WEB_VITAL_NAMES,
  ANALYTICS_CONFIG,
} from "../constants/analytics.constants";

// Shared validation
const eventIdSchema = z.string().uuid();

const pagePathSchema = z
  .string()
  .min(1)
  .max(ANALYTICS_CONFIG.MAX_PAGE_LENGTH)
  .refine(
    (value) =>
      value.startsWith("/") && !value.startsWith("//") && !value.includes("\\"),
    "Expected a local page path.",
  )
  .refine((value) => {
    try {
      const url = new URL(value, "https://portfolio.invalid");
      return url.origin === "https://portfolio.invalid";
    } catch {
      return false;
    }
  }, "Invalid page path.");

const occurredAtSchema = z.iso.datetime({ offset: true }).optional();

const baseEventSchema = z.object({
  eventId: eventIdSchema,
  page: pagePathSchema,
  occurredAt: occurredAtSchema,
});

// Event-specific schemas
const pageViewEventSchema = z
  .object({
    eventId: z.string().uuid(),
    name: z.literal("page_view"),
    page: pagePathSchema,
    properties: z.object({}).strict().default({}),
    occurredAt: occurredAtSchema,
  })
  .strict();

const scrollDepthEventSchema = baseEventSchema.extend({
  name: z.literal("scroll_depth"),
  properties: z
    .object({
      percentage: z.union([
        z.literal(25),
        z.literal(50),
        z.literal(75),
        z.literal(100),
      ]),
    })
    .strict(),
});

const projectViewEventSchema = baseEventSchema.extend({
  name: z.literal("project_view"),
  properties: z
    .object({
      projectSlug: z
        .string()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
        .max(180),
      sourcePage: pagePathSchema.optional(),
    })
    .strict(),
});

const projectGalleryInteractionEventSchema = baseEventSchema.extend({
  name: z.literal("project_gallery_interaction"),
  properties: z
    .object({
      projectSlug: z
        .string()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
        .max(180),
      imageIndex: z.number().int().min(0).max(100),
      interaction: z.enum(["next", "previous", "select"]),
    })
    .strict(),
});

const projectShareEventSchema = baseEventSchema.extend({
  name: z.literal("project_share"),
  properties: z
    .object({
      projectSlug: z
        .string()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
        .max(180),
      shareMethod: z.literal("copy_link"),
    })
    .strict(),
});

const ctaClickEventSchema = baseEventSchema.extend({
  name: z.literal("cta_click"),
  properties: z
    .object({
      ctaId: z
        .string()
        .regex(/^[a-z0-9_-]+$/)
        .max(80),
      destination: pagePathSchema.optional(),
    })
    .strict(),
});

const resumeDownloadEventSchema = baseEventSchema.extend({
  name: z.literal("resume_download"),
  properties: z
    .object({
      format: z.enum(["pdf", "other"]).default("pdf"),
    })
    .strict()
    .default({ format: "pdf" }),
});

const contactPageViewEventSchema = baseEventSchema.extend({
  name: z.literal("contact_page_view"),
  properties: z.object({}).strict().default({}),
});

const contactFormSubmitEventSchema = baseEventSchema.extend({
  name: z.literal("contact_form_submit"),
  properties: z
    .object({
      outcome: z.enum(["success", "failure"]),
    })
    .strict(),
});

const socialLinkClickEventSchema = baseEventSchema.extend({
  name: z.literal("social_link_click"),
  properties: z
    .object({
      platform: z.enum([
        "github",
        "linkedin",
        "twitter",
        "x",
        "instagram",
        "behance",
        "dribbble",
        "other",
      ]),
    })
    .strict(),
});

const externalLinkClickEventSchema = baseEventSchema.extend({
  name: z.literal("external_link_click"),
  properties: z
    .object({
      destinationHost: z.string().min(1).max(253),
      linkType: z.enum(["live_demo", "source_code", "other"]),
    })
    .strict(),
});

const webVitalEventSchema = baseEventSchema.extend({
  name: z.literal("web_vital"),
  properties: z
    .object({
      metricId: z.string().min(1).max(200),
      metric: z.enum(ANALYTICS_WEB_VITAL_NAMES),
      value: z.number().finite().min(0).max(120_000),
      rating: z.enum(["good", "needs-improvement", "poor"]),
    })
    .strict(),
});

// Client-provided device measurements
// -----------------------------------------------------------------------------
// These values are measurements, not trusted identity or location data.
// Browser, OS, and location are derived on the server.
const screenDimensionSchema = z
  .number()
  .int()
  .min(1)
  .max(ANALYTICS_CONFIG.MAX_SCREEN_DIMENSION);

const devicePixelRatioSchema = z
  .number()
  .finite()
  .min(0.1)
  .max(ANALYTICS_CONFIG.MAX_DEVICE_PIXEL_RATIO);

export const analyticsClientDeviceSchema = z
  .object({
    screenWidth: screenDimensionSchema.optional(),
    screenHeight: screenDimensionSchema.optional(),
    viewportWidth: screenDimensionSchema.optional(),
    viewportHeight: screenDimensionSchema.optional(),
    pixelRatio: devicePixelRatioSchema.optional(),
  })
  .strict();

// Public schemas
export const analyticsEventSchema = z.discriminatedUnion("name", [
  pageViewEventSchema,
  scrollDepthEventSchema,
  projectViewEventSchema,
  projectGalleryInteractionEventSchema,
  projectShareEventSchema,
  ctaClickEventSchema,
  resumeDownloadEventSchema,
  contactPageViewEventSchema,
  contactFormSubmitEventSchema,
  socialLinkClickEventSchema,
  externalLinkClickEventSchema,
  webVitalEventSchema,
]);

export const analyticsEventBatchSchema = z
  .object({
    events: z
      .array(analyticsEventSchema)
      .min(1)
      .max(ANALYTICS_CONFIG.MAX_EVENT_BATCH_SIZE),
    device: analyticsClientDeviceSchema.optional(),
  })
  .strict();

export type ValidatedAnalyticsEvent = z.infer<typeof analyticsEventSchema>;

export type ValidatedAnalyticsEventBatch = z.infer<
  typeof analyticsEventBatchSchema
>;

export type ValidatedAnalyticsClientDevice = z.infer<
  typeof analyticsClientDeviceSchema
>;

// Server-derived device information
export const analyticsDeviceSchema = z
  .object({
    category: z.enum(ANALYTICS_DEVICE_CATEGORIES),
    browser: z.string().max(80).nullable(),
    browserVersion: z
      .string()
      .max(ANALYTICS_CONFIG.MAX_BROWSER_VERSION_LENGTH)
      .nullable(),
    operatingSystem: z.string().max(80).nullable(),
    operatingSystemVersion: z
      .string()
      .max(ANALYTICS_CONFIG.MAX_BROWSER_VERSION_LENGTH)
      .nullable(),
    viewportClass: z.enum(["small", "medium", "large", "unknown"]),
    screenWidth: screenDimensionSchema.nullable(),
    screenHeight: screenDimensionSchema.nullable(),
    viewportWidth: screenDimensionSchema.nullable(),
    viewportHeight: screenDimensionSchema.nullable(),
    pixelRatio: devicePixelRatioSchema.nullable(),
  })
  .strict();
