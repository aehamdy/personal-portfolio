import {
  ANALYTICS_CONFIG,
  BASIC_ANALYTICS_EVENT_NAMES,
  FULL_ANALYTICS_EVENT_NAMES,
} from "../constants/analytics.constants";

type AnalyticsEventBase = {
  eventId: string;
  page: string;
  occurredAt: string;
};

export type AnalyticsClientEvent =
  | (AnalyticsEventBase & {
      name: "page_view";
      properties: Record<string, never>;
    })
  | (AnalyticsEventBase & {
      name: "scroll_depth";
      properties: {
        percentage: 25 | 50 | 75 | 100;
      };
    })
  | (AnalyticsEventBase & {
      name: "project_view";
      properties: {
        projectSlug: string;
        sourcePage?: string;
      };
    })
  | (AnalyticsEventBase & {
      name: "project_gallery_interaction";
      properties: {
        projectSlug: string;
        imageIndex: number;
        interaction: "next" | "previous" | "select";
      };
    })
  | (AnalyticsEventBase & {
      name: "project_share";
      properties: {
        projectSlug: string;
        shareMethod: "copy_link";
      };
    })
  | (AnalyticsEventBase & {
      name: "cta_click";
      properties: {
        ctaId: string;
        destination?: string;
      };
    })
  | (AnalyticsEventBase & {
      name: "resume_download";
      properties: {
        format?: "pdf" | "other";
      };
    })
  | (AnalyticsEventBase & {
      name: "contact_page_view";
      properties: Record<string, never>;
    })
  | (AnalyticsEventBase & {
      name: "contact_form_submit";
      properties: {
        outcome: "success" | "failure";
      };
    })
  | (AnalyticsEventBase & {
      name: "social_link_click";
      properties: {
        platform:
          | "github"
          | "linkedin"
          | "twitter"
          | "x"
          | "instagram"
          | "behance"
          | "dribbble"
          | "other";
      };
    })
  | (AnalyticsEventBase & {
      name: "external_link_click";
      properties: {
        destinationHost: string;
        linkType: "live_demo" | "source_code" | "other";
      };
    })
  | (AnalyticsEventBase & {
      name: "web_vital";
      properties: {
        metricId: string;
        metric: "CLS" | "INP" | "LCP" | "FCP" | "TTFB";
        value: number;
        rating: "good" | "needs-improvement" | "poor";
      };
    });

type AnalyticsEventName = AnalyticsClientEvent["name"];

type AnalyticsClientDevice = {
  screenWidth: number;
  screenHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  pixelRatio: number;
};

type AnalyticsLevel = "basic" | "full" | "disabled";

const eventQueue: AnalyticsClientEvent[] = [];

let flushTimer: ReturnType<typeof setTimeout> | null = null;
let isFlushing = false;
let flushAbortController: AbortController | null = null;

// Changes whenever pending events are intentionally invalidated.
let queueRevision = 0;

// Prevent stale callbacks from adding events after analytics is disabled.
let analyticsLevel: AnalyticsLevel = "basic";

function createEventId() {
  return crypto.randomUUID();
}

function getCurrentPage() {
  return window.location.pathname;
}

function isBasicEvent(event: AnalyticsClientEvent): boolean {
  return (BASIC_ANALYTICS_EVENT_NAMES as readonly string[]).includes(
    event.name,
  );
}

function isAllowedEvent(
  eventName: AnalyticsEventName,
  level: Exclude<AnalyticsLevel, "disabled">,
) {
  const allowedEvents =
    level === "basic"
      ? BASIC_ANALYTICS_EVENT_NAMES
      : FULL_ANALYTICS_EVENT_NAMES;

  return (allowedEvents as readonly string[]).includes(eventName);
}

function getClientDevice(): AnalyticsClientDevice | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }

  const screenWidth = window.screen.width;
  const screenHeight = window.screen.height;
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const pixelRatio = window.devicePixelRatio || 1;

  const values = [
    screenWidth,
    screenHeight,
    viewportWidth,
    viewportHeight,
    pixelRatio,
  ];

  if (
    values.some(
      (value) =>
        !Number.isFinite(value) ||
        value <= 0 ||
        value > ANALYTICS_CONFIG.MAX_SCREEN_DIMENSION,
    )
  ) {
    return undefined;
  }

  if (pixelRatio > ANALYTICS_CONFIG.MAX_DEVICE_PIXEL_RATIO) {
    return undefined;
  }

  return {
    screenWidth,
    screenHeight,
    viewportWidth,
    viewportHeight,
    pixelRatio,
  };
}

function scheduleFlush() {
  if (flushTimer || eventQueue.length === 0) {
    return;
  }

  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flushAnalyticsEvents();
  }, 3000);
}

/**
 * Updates the client-side analytics level.
 *
 * Call this after loading the saved preference and after a
 * successful preference change.
 */
export function setAnalyticsQueueLevel(level: AnalyticsLevel) {
  analyticsLevel = level;

  if (level === "disabled") {
    clearAllAnalyticsEvents();
    return;
  }

  if (level === "basic") {
    clearPendingOptionalAnalyticsEvents();
  }
}

/**
 * Removes pending Full-only events and aborts an active request.
 * Basic events, including page views and scroll depth, are preserved.
 */
export function clearPendingOptionalAnalyticsEvents() {
  queueRevision += 1;
  analyticsLevel = "basic";

  const basicEvents = eventQueue.filter(isBasicEvent);

  eventQueue.length = 0;
  eventQueue.push(...basicEvents);

  flushAbortController?.abort();

  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }

  if (eventQueue.length > 0) {
    scheduleFlush();
  }
}

/**
 * Removes every pending event and aborts an active request.
 * Use when the visitor disables analytics.
 */
export function clearAllAnalyticsEvents() {
  queueRevision += 1;
  analyticsLevel = "disabled";

  eventQueue.length = 0;

  flushAbortController?.abort();

  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
}

export function trackAnalyticsEvent<T extends AnalyticsEventName>(
  name: T,
  properties: Extract<AnalyticsClientEvent, { name: T }>["properties"],
  consent: "basic" | "full",
) {
  if (typeof window === "undefined" || analyticsLevel === "disabled") {
    return;
  }

  if (analyticsLevel !== consent) {
    return;
  }

  if (!isAllowedEvent(name, consent)) {
    return;
  }

  const event = {
    eventId: createEventId(),
    name,
    page: getCurrentPage(),
    properties,
    occurredAt: new Date().toISOString(),
  } as AnalyticsClientEvent;

  eventQueue.push(event);

  if (eventQueue.length >= ANALYTICS_CONFIG.MAX_EVENT_BATCH_SIZE) {
    void flushAnalyticsEvents();
  } else {
    scheduleFlush();
  }
}

export async function flushAnalyticsEvents() {
  if (isFlushing || eventQueue.length === 0) {
    return;
  }

  if (analyticsLevel === "disabled") {
    clearAllAnalyticsEvents();
    return;
  }

  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }

  isFlushing = true;

  const batch = eventQueue.splice(0, ANALYTICS_CONFIG.MAX_EVENT_BATCH_SIZE);

  const batchRevision = queueRevision;
  const abortController = new AbortController();

  flushAbortController = abortController;

  try {
    const response = await fetch("/api/v1/analytics/events", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "same-origin",
      keepalive: true,
      signal: abortController.signal,
      body: JSON.stringify({
        events: batch,
        device: getClientDevice(),
      }),
    });

    const result: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      console.error("[Analytics] Request rejected:", {
        status: response.status,
        result,
      });

      throw new Error("Analytics request failed.");
    }

    console.info("[Analytics] Events submitted:", result);
  } catch (error) {
    if (batchRevision === queueRevision) {
      eventQueue.unshift(...batch);
    } else if (analyticsLevel === "basic") {
      eventQueue.unshift(...batch.filter(isBasicEvent));
    }

    if (!(error instanceof DOMException && error.name === "AbortError")) {
      console.error("[Analytics] Event submission failed:", error);
    }

    const maxQueueSize = ANALYTICS_CONFIG.MAX_EVENT_BATCH_SIZE * 2;

    if (eventQueue.length > maxQueueSize) {
      eventQueue.splice(maxQueueSize);
    }
  } finally {
    if (flushAbortController === abortController) {
      flushAbortController = null;
    }

    isFlushing = false;

    if (eventQueue.length > 0) {
      scheduleFlush();
    }
  }
}
