import "server-only";

import { model, models, Schema } from "mongoose";

import type { Visitor } from "../types/analytics.types";

// Reusable schemas
const trafficAttributionSchema = new Schema(
  {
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
    landingPage: {
      type: String,
      default: null,
    },
  },
  { _id: false },
);

const visitorConsentSchema = new Schema(
  {
    status: {
      type: String,
      enum: ["granted", "revoked"],
      required: true,
    },
    policyVersion: {
      type: String,
      required: true,
    },
    updatedAt: {
      type: Date,
      required: true,
    },
  },
  { _id: false },
);

// Main visitor schema
const visitorSchema = new Schema<Visitor>(
  {
    visitorKeyHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },

    firstSeenAt: {
      type: Date,
      required: true,
      default: Date.now,
    },

    lastSeenAt: {
      type: Date,
      required: true,
      default: Date.now,
    },

    totalSessions: {
      type: Number,
      default: 0,
      min: 0,
    },

    firstTouch: {
      type: trafficAttributionSchema,
      required: true,
    },

    consent: {
      type: visitorConsentSchema,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "analytics_visitors",
  },
);

// Indexes
visitorSchema.index({ lastSeenAt: -1 });

visitorSchema.index({ firstSeenAt: -1 });

// Model
const VisitorModel =
  models.AnalyticsVisitor || model<Visitor>("AnalyticsVisitor", visitorSchema);

export default VisitorModel;
