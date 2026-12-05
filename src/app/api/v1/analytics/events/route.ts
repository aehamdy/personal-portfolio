import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import {
  ANALYTICS_CONFIG,
  BASIC_ANALYTICS_EVENT_NAMES,
  FULL_ANALYTICS_EVENT_NAMES,
} from "@/features/analytics/constants/analytics.constants";
import AnalyticsEventModel from "@/features/analytics/models/analytics-event.model";
import { analyticsEventBatchSchema } from "@/features/analytics/schemas/analytics-event.schema";

import {
  getOrCreateAnalyticsSession,
  updateAnalyticsSessionActivity,
} from "@/features/analytics/server/analytics-session.service";

import {
  getVisitorByToken,
  updateVisitorLastSeen,
} from "@/features/analytics/server/visitor.service";

import { getSafePagePath } from "@/features/analytics/utils/analytics.utils";

import type {
  AnalyticsDevice,
  AnalyticsEventName,
  AnalyticsLocation,
} from "@/features/analytics/types/analytics.types";
import {
  getAnalyticsCookieTokens,
  setAnalyticsSessionCookie,
  setAnalyticsVisitorCookie,
} from "@/features/analytics/server/analytics-cookie.service";

// -----------------------------------------------------------------------------
// Request validation
// -----------------------------------------------------------------------------

function isSameOriginRequest(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (!origin) {
    return false;
  }

  try {
    return new URL(origin).origin === request.nextUrl.origin;
  } catch {
    return false;
  }
}

function isAdminAnalyticsPage(page: string) {
  return page === "/admin" || page.startsWith("/admin/");
}

function isDuplicateKeyError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function isEventTimestampValid(occurredAt: string | undefined, now: Date) {
  if (!occurredAt) {
    return true;
  }

  const timestamp = new Date(occurredAt).getTime();
  const currentTime = now.getTime();

  return (
    Number.isFinite(timestamp) &&
    timestamp >= currentTime - ANALYTICS_CONFIG.MAX_EVENT_AGE_MS &&
    timestamp <= currentTime + 5 * 60 * 1000
  );
}

// -----------------------------------------------------------------------------
// Device information
// -----------------------------------------------------------------------------

interface ClientDeviceMeasurements {
  screenWidth?: number;
  screenHeight?: number;
  viewportWidth?: number;
  viewportHeight?: number;
  pixelRatio?: number;
}

function extractVersion(userAgent: string, pattern: RegExp): string | null {
  const match = userAgent.match(pattern);

  return match?.[1]?.replace(/_/g, ".") ?? null;
}

function getViewportClass(
  viewportWidth: number | undefined,
): AnalyticsDevice["viewportClass"] {
  if (viewportWidth === undefined) {
    return "unknown";
  }

  if (viewportWidth < 640) {
    return "small";
  }

  if (viewportWidth < 1024) {
    return "medium";
  }

  return "large";
}

function getDeviceFromUserAgent(
  userAgent: string | null,
  measurements: ClientDeviceMeasurements = {},
): AnalyticsDevice {
  const ua = userAgent ?? "";

  // Device category
  let category: AnalyticsDevice["category"] = "unknown";

  if (/ipad|tablet|playbook|silk/i.test(ua)) {
    category = "tablet";
  } else if (/mobile|iphone|ipod|android/i.test(ua)) {
    category = "mobile";
  } else if (ua) {
    category = "desktop";
  }

  // Browser
  let browser: string | null = null;
  let browserVersion: string | null = null;

  const browserPatterns: Array<{
    name: string;
    pattern: RegExp;
  }> = [
    { name: "Edge", pattern: /Edg\/([\d.]+)/i },
    { name: "Opera", pattern: /OPR\/([\d.]+)/i },
    { name: "Firefox", pattern: /Firefox\/([\d.]+)/i },
    { name: "Chrome", pattern: /Chrome\/([\d.]+)/i },
    { name: "Safari", pattern: /Version\/([\d.]+).*Safari/i },
  ];

  for (const item of browserPatterns) {
    const version = extractVersion(ua, item.pattern);

    if (version) {
      browser = item.name;
      browserVersion = version;
      break;
    }
  }

  // Operating system
  let operatingSystem: string | null = null;
  let operatingSystemVersion: string | null = null;

  const windowsVersion = extractVersion(ua, /Windows NT ([\d.]+)/i);

  const androidVersion = extractVersion(ua, /Android ([\d.]+)/i);

  const iosVersion = extractVersion(ua, /(?:iPhone OS|CPU OS) ([\d_]+)/i);

  const macVersion = extractVersion(ua, /Mac OS X ([\d_]+)/i);

  if (/Windows/i.test(ua)) {
    operatingSystem = "Windows";
    operatingSystemVersion = windowsVersion;
  } else if (/iPhone|iPad|iPod/i.test(ua)) {
    operatingSystem = "iOS";
    operatingSystemVersion = iosVersion;
  } else if (/Android/i.test(ua)) {
    operatingSystem = "Android";
    operatingSystemVersion = androidVersion;
  } else if (/Mac OS X|Macintosh/i.test(ua)) {
    operatingSystem = "macOS";
    operatingSystemVersion = macVersion;
  } else if (/Linux/i.test(ua)) {
    operatingSystem = "Linux";
  }

  return {
    category,
    browser,
    browserVersion,
    operatingSystem,
    operatingSystemVersion,
    viewportClass: getViewportClass(measurements.viewportWidth),
    screenWidth: measurements.screenWidth ?? null,
    screenHeight: measurements.screenHeight ?? null,
    viewportWidth: measurements.viewportWidth ?? null,
    viewportHeight: measurements.viewportHeight ?? null,
    pixelRatio: measurements.pixelRatio ?? null,
  };
}

// -----------------------------------------------------------------------------
// Location information
// -----------------------------------------------------------------------------

function sanitizeLocationHeader(value: string | null): string | null {
  if (!value) {
    return null;
  }

  let normalized = value;

  try {
    normalized = decodeURIComponent(value);
  } catch {
    // Keep the original value when it is not valid URI encoding.
  }

  normalized = normalized
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, ANALYTICS_CONFIG.MAX_LOCATION_FIELD_LENGTH);

  return normalized || null;
}

function getLocationFromRequest(request: NextRequest): AnalyticsLocation {
  const countryHeader = sanitizeLocationHeader(
    request.headers.get("x-vercel-ip-country"),
  );

  const countryCode =
    countryHeader && /^[A-Za-z]{2}$/.test(countryHeader)
      ? countryHeader.toUpperCase()
      : null;

  return {
    countryCode,
    region: sanitizeLocationHeader(
      request.headers.get("x-vercel-ip-country-region"),
    ),
    city: sanitizeLocationHeader(request.headers.get("x-vercel-ip-city")),
  };
}

// -----------------------------------------------------------------------------
// Referrer information
// -----------------------------------------------------------------------------

function getReferrerDomain(referrerHeader: string | null): string | null {
  if (!referrerHeader) {
    return null;
  }

  try {
    return new URL(referrerHeader).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

// -----------------------------------------------------------------------------
// Event ingestion
// -----------------------------------------------------------------------------

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 },
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);

  if (contentLength > ANALYTICS_CONFIG.MAX_EVENT_BODY_BYTES) {
    return NextResponse.json(
      { error: "Request body is too large." },
      { status: 413 },
    );
  }

  let rawBody: string;

  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json(
      { error: "Unable to read request body." },
      { status: 400 },
    );
  }

  if (
    new TextEncoder().encode(rawBody).byteLength >
    ANALYTICS_CONFIG.MAX_EVENT_BODY_BYTES
  ) {
    return NextResponse.json(
      { error: "Request body is too large." },
      { status: 413 },
    );
  }

  let body: unknown;

  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = analyticsEventBatchSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid analytics event payload.",
        issues: parsed.error.issues,
      },
      { status: 400 },
    );
  }

  const now = new Date();
  const events = parsed.data.events;

  if (events.some((event) => !isEventTimestampValid(event.occurredAt, now))) {
    return NextResponse.json(
      { error: "One or more event timestamps are invalid." },
      { status: 400 },
    );
  }

  const safeEvents = events.map((event) => ({
    event,
    page: getSafePagePath(event.page, request.nextUrl.origin),
  }));

  if (safeEvents.some(({ page }) => !page)) {
    return NextResponse.json(
      { error: "One or more event page paths are invalid." },
      { status: 400 },
    );
  }

  const publicEvents = safeEvents.filter(
    ({ page }) => !isAdminAnalyticsPage(page!),
  );

  const ignoredAdminEvents = safeEvents.length - publicEvents.length;

  if (publicEvents.length === 0) {
    return NextResponse.json({
      success: true,
      accepted: 0,
      duplicates: 0,
      ignored: ignoredAdminEvents,
    });
  }

  const { visitorToken, sessionToken, analyticsLevel } =
    getAnalyticsCookieTokens(request);

  // Disabled means no event ingestion or session creation.
  if (analyticsLevel === "disabled") {
    return NextResponse.json(
      { error: "Analytics is disabled." },
      { status: 403 },
    );
  }

  const allowedEventNames = new Set<string>(
    analyticsLevel === "basic"
      ? BASIC_ANALYTICS_EVENT_NAMES
      : FULL_ANALYTICS_EVENT_NAMES,
  );

  // Never trust the client to decide which analytics level is active.
  if (events.some((event) => !allowedEventNames.has(event.name))) {
    return NextResponse.json(
      {
        error: "One or more events are not allowed for this analytics level.",
      },
      { status: 403 },
    );
  }

  try {
    // Resolve persistent identity only for Full analytics.
    const visitor =
      analyticsLevel === "full" && visitorToken
        ? await getVisitorByToken(visitorToken)
        : null;

    if (analyticsLevel === "full" && !visitor?._id) {
      return NextResponse.json(
        {
          error: "A valid Full analytics visitor identity is required.",
        },
        { status: 403 },
      );
    }

    // Find events that have already been stored.
    // Duplicate-only requests must not touch sessions.
    const eventIds = publicEvents.map(({ event }) => event.eventId);

    const existingEvents = await AnalyticsEventModel.find({
      eventId: { $in: eventIds },
    })
      .select("eventId")
      .lean()
      .exec();

    const existingEventIds = new Set(
      existingEvents.map((event) => event.eventId),
    );

    const pendingEvents = publicEvents.filter(
      ({ event }) => !existingEventIds.has(event.eventId),
    );

    if (pendingEvents.length === 0) {
      return NextResponse.json({
        success: true,
        accepted: 0,
        duplicates: publicEvents.length,
        ignored: ignoredAdminEvents,
      });
    }

    // Basic sessions are anonymous.
    // Full sessions are associated with a persistent visitor.
    const visitorId: Types.ObjectId | null =
      analyticsLevel === "full" && visitor?._id ? visitor._id : null;

    const firstPage =
      pendingEvents.find(({ event }) => event.name === "page_view")?.page ??
      pendingEvents[0].page!;

    // Basic analytics stores referrer domain only.
    // Full analytics uses the visitor's original first-touch attribution.
    const attribution =
      analyticsLevel === "full" && visitor
        ? visitor.firstTouch
        : {
            source: null,
            medium: null,
            campaign: null,
            referrerDomain: getReferrerDomain(request.headers.get("referer")),
            landingPage: firstPage,
          };

    const device = getDeviceFromUserAgent(
      request.headers.get("user-agent"),
      parsed.data.device,
    );

    const location = getLocationFromRequest(request);

    // Both Basic and Full analytics use sessions.
    // Only Full sessions have a persistent visitorId.
    const sessionResult = await getOrCreateAnalyticsSession({
      sessionToken: sessionToken ?? undefined,
      visitorId,
      analyticsLevel,
      landingPage: firstPage,
      attribution,
      device,
      location,
    });

    const sessionId = sessionResult.session._id;
    const activeSessionToken = sessionResult.sessionToken;

    if (!sessionId) {
      throw new Error("Session creation did not return an ID.");
    }

    let insertedCount = 0;
    let insertedPageViews = 0;
    let lastInsertedPage: string | null = null;

    for (const { event, page } of pendingEvents) {
      const eventDocument = {
        eventId: event.eventId,
        name: event.name as AnalyticsEventName,
        page: page!,
        properties: event.properties ?? {},
        occurredAt: event.occurredAt ? new Date(event.occurredAt) : now,
        receivedAt: now,
        visitorId,
        sessionId,
      };

      try {
        const result = await AnalyticsEventModel.updateOne(
          { eventId: event.eventId },
          {
            $setOnInsert: eventDocument,
          },
          {
            upsert: true,
          },
        );

        if (result.upsertedCount > 0) {
          insertedCount += 1;
          lastInsertedPage = page!;

          if (event.name === "page_view") {
            insertedPageViews += 1;
          }
        }
      } catch (error) {
        if (isDuplicateKeyError(error)) {
          continue;
        }

        throw error;
      }
    }

    // Update session and visitor activity only when new events were inserted.
    if (insertedCount > 0 && lastInsertedPage) {
      await updateAnalyticsSessionActivity(
        sessionId,
        lastInsertedPage,
        insertedPageViews,
      );

      if (analyticsLevel === "full" && visitorId) {
        await updateVisitorLastSeen(visitorId);
      }
    }

    const response = NextResponse.json({
      success: true,
      accepted: insertedCount,
      duplicates: publicEvents.length - insertedCount,
      ignored: ignoredAdminEvents,
    });

    // Refresh persistent visitor identity only for Full analytics.
    if (analyticsLevel === "full" && visitorToken && visitorId) {
      setAnalyticsVisitorCookie(response, visitorToken);
    }

    // Both active analytics levels receive a session cookie.
    setAnalyticsSessionCookie(response, activeSessionToken);

    return response;
  } catch (error) {
    console.error("[Analytics] Event ingestion failed:", error);

    return NextResponse.json(
      { error: "Unable to process analytics events." },
      { status: 500 },
    );
  }
}
