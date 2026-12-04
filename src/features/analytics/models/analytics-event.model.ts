import "server-only";

import { model, models, Schema } from "mongoose";

import type { AnalyticsEvent } from "../types/analytics.types";
import { ANALYTICS_EVENT_NAMES } from "../constants/analytics.constants";

const analyticsEventSchema = new Schema<AnalyticsEvent>(
  {
    eventId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    visitorId: {
      type: Schema.Types.ObjectId,
      ref: "AnalyticsVisitor",
      default: null,
      index: true,
    },

    sessionId: {
      type: Schema.Types.ObjectId,
      ref: "AnalyticsSession",
      default: null,
      index: true,
    },

    name: {
      type: String,
      enum: ANALYTICS_EVENT_NAMES,
      required: true,
    },

    page: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2048,
    },

    properties: {
      type: Schema.Types.Mixed,
      default: {},
    },

    occurredAt: {
      type: Date,
      required: true,
    },

    receivedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "analytics_events",
  },
);

analyticsEventSchema.index({
  sessionId: 1,
  occurredAt: 1,
});

analyticsEventSchema.index({
  visitorId: 1,
  occurredAt: -1,
});

analyticsEventSchema.index({
  name: 1,
  occurredAt: -1,
});

const AnalyticsEventModel =
  models.AnalyticsEvent ||
  model<AnalyticsEvent>("AnalyticsEvent", analyticsEventSchema);

export default AnalyticsEventModel;
