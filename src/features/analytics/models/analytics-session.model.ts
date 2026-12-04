import "server-only";

import { model, models, Schema } from "mongoose";

import { ANALYTICS_CONFIG } from "../constants/analytics.constants";
import type { AnalyticsSession } from "../types/analytics.types";

// -----------------------------------------------------------------------------
// Reusable schemas
// -----------------------------------------------------------------------------

const analyticsDeviceSchema = new Schema(
  {
    category: {
      type: String,
      enum: ["desktop", "mobile", "tablet", "unknown"],
      default: "unknown",
    },

    browser: {
      type: String,
      maxlength: 80,
      default: null,
    },

    browserVersion: {
      type: String,
      maxlength: ANALYTICS_CONFIG.MAX_BROWSER_VERSION_LENGTH,
      default: null,
    },

    operatingSystem: {
      type: String,
      maxlength: 80,
      default: null,
    },

    operatingSystemVersion: {
      type: String,
      maxlength: ANALYTICS_CONFIG.MAX_BROWSER_VERSION_LENGTH,
      default: null,
    },

    viewportClass: {
      type: String,
      enum: ["small", "medium", "large", "unknown"],
      default: "unknown",
    },

    screenWidth: {
      type: Number,
      min: 1,
      max: ANALYTICS_CONFIG.MAX_SCREEN_DIMENSION,
      default: null,
    },

    screenHeight: {
      type: Number,
      min: 1,
      max: ANALYTICS_CONFIG.MAX_SCREEN_DIMENSION,
      default: null,
    },

    viewportWidth: {
      type: Number,
      min: 1,
      max: ANALYTICS_CONFIG.MAX_SCREEN_DIMENSION,
      default: null,
    },

    viewportHeight: {
      type: Number,
      min: 1,
      max: ANALYTICS_CONFIG.MAX_SCREEN_DIMENSION,
      default: null,
    },

    pixelRatio: {
      type: Number,
      min: 0.1,
      max: ANALYTICS_CONFIG.MAX_DEVICE_PIXEL_RATIO,
      default: null,
    },
  },
  { _id: false },
);

const analyticsLocationSchema = new Schema(
  {
    countryCode: {
      type: String,
      maxlength: 2,
      default: null,
    },

    region: {
      type: String,
      maxlength: ANALYTICS_CONFIG.MAX_LOCATION_FIELD_LENGTH,
      default: null,
    },

    city: {
      type: String,
      maxlength: ANALYTICS_CONFIG.MAX_LOCATION_FIELD_LENGTH,
      default: null,
    },
  },
  { _id: false },
);

// -----------------------------------------------------------------------------
// Main session schema
// -----------------------------------------------------------------------------

const analyticsSessionSchema = new Schema<AnalyticsSession>(
  {
    sessionKeyHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },

    visitorId: {
      type: Schema.Types.ObjectId,
      ref: "AnalyticsVisitor",
      default: null,
    },

    analyticsLevel: {
      type: String,
      enum: ["basic", "full"],
      required: true,
    },

    startedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },

    lastActivityAt: {
      type: Date,
      required: true,
      default: Date.now,
    },

    endedAt: {
      type: Date,
      default: null,
    },

    landingPage: {
      type: String,
      required: true,
      maxlength: ANALYTICS_CONFIG.MAX_PAGE_LENGTH,
    },

    exitPage: {
      type: String,
      default: null,
      maxlength: ANALYTICS_CONFIG.MAX_PAGE_LENGTH,
    },

    source: {
      type: String,
      default: null,
    },

    medium: {
      type: String,
      default: null,
    },

    campaign: {
      type: String,
      default: null,
    },

    referrerDomain: {
      type: String,
      default: null,
    },

    device: {
      type: analyticsDeviceSchema,
      required: true,
    },

    location: {
      type: analyticsLocationSchema,
      required: true,
    },

    pageViews: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "analytics_sessions",
  },
);

// -----------------------------------------------------------------------------
// Indexes
// -----------------------------------------------------------------------------

analyticsSessionSchema.index({
  visitorId: 1,
  startedAt: -1,
});

analyticsSessionSchema.index({
  analyticsLevel: 1,
  startedAt: -1,
});

analyticsSessionSchema.index({
  lastActivityAt: -1,
});

// -----------------------------------------------------------------------------
// Model
// -----------------------------------------------------------------------------

const AnalyticsSessionModel =
  models.AnalyticsSession ||
  model<AnalyticsSession>("AnalyticsSession", analyticsSessionSchema);

export default AnalyticsSessionModel;
