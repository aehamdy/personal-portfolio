import type { Types } from "mongoose";

import {
  ANALYTICS_EVENT_NAMES,
  ANALYTICS_LEVELS,
  ANALYTICS_DEVICE_CATEGORIES,
} from "../constants/analytics.constants";

export type AnalyticsLevel = (typeof ANALYTICS_LEVELS)[number];

export type ActiveAnalyticsLevel = Exclude<AnalyticsLevel, "disabled">;

/**
 * Retained for compatibility with existing visitor consent records.
 * Visitor documents are used only for Full Analytics.
 */
export type AnalyticsConsentStatus = "granted" | "revoked";

export type DeviceCategory = (typeof ANALYTICS_DEVICE_CATEGORIES)[number];

export type AnalyticsEventName = (typeof ANALYTICS_EVENT_NAMES)[number];

export interface TrafficAttribution {
  source: string | null;
  medium: string | null;
  campaign: string | null;
  referrerDomain: string | null;
  landingPage: string | null;
}

export interface VisitorConsent {
  status: AnalyticsConsentStatus;
  policyVersion: string;
  updatedAt: Date;
}

export interface Visitor {
  _id?: Types.ObjectId;
  visitorKeyHash: string;
  firstSeenAt: Date;
  lastSeenAt: Date;
  totalSessions: number;
  firstTouch: TrafficAttribution;
  consent: VisitorConsent;
}

export interface AnalyticsDevice {
  category: DeviceCategory;

  browser: string | null;
  browserVersion: string | null;

  operatingSystem: string | null;
  operatingSystemVersion: string | null;

  viewportClass: string;

  screenWidth: number | null;
  screenHeight: number | null;

  viewportWidth: number | null;
  viewportHeight: number | null;

  pixelRatio: number | null;
}

export interface AnalyticsLocation {
  countryCode: string | null;
  region: string | null;
  city: string | null;
}

export interface AnalyticsSession {
  _id?: Types.ObjectId;

  sessionKeyHash: string;

  /**
   * Basic sessions have no persistent visitor association.
   * Full sessions are linked to a Visitor document.
   */
  visitorId: Types.ObjectId | null;

  analyticsLevel: ActiveAnalyticsLevel;

  startedAt: Date;
  lastActivityAt: Date;
  endedAt: Date | null;

  landingPage: string;
  exitPage: string | null;

  source: string | null;
  medium: string | null;
  campaign: string | null;
  referrerDomain: string | null;

  device: AnalyticsDevice;
  location: AnalyticsLocation;

  pageViews: number;
}

export interface AnalyticsEvent {
  _id?: Types.ObjectId;

  eventId: string;

  visitorId: Types.ObjectId | null;
  sessionId: Types.ObjectId | null;

  name: AnalyticsEventName;
  page: string;

  properties: Record<string, unknown>;

  occurredAt: Date;
  receivedAt: Date;
}
