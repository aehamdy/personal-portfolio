import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import {
  ANALYTICS_CONFIG,
  ANALYTICS_LEVELS,
} from "@/features/analytics/constants/analytics.constants";
import {
  getOrCreateVisitor,
  getVisitorByToken,
  updateVisitorConsent,
} from "@/features/analytics/server/visitor.service";
import {
  getSafePagePath,
  getTrafficAttribution,
} from "@/features/analytics/utils/analytics.utils";
import {
  clearAnalyticsCookies,
  getAnalyticsCookieTokens,
  setAnalyticsPreferenceCookie,
  setAnalyticsVisitorCookie,
} from "@/features/analytics/server/analytics-cookie.service";
import { isAnalyticsEnabled } from "@/features/analytics/server/analytics-environment";

const consentRequestSchema = z
  .object({
    analyticsLevel: z.enum(ANALYTICS_LEVELS),
    page: z.string().min(1).max(ANALYTICS_CONFIG.MAX_PAGE_LENGTH).optional(),
    referrer: z
      .string()
      .max(ANALYTICS_CONFIG.MAX_PAGE_LENGTH)
      .nullable()
      .optional(),
  })
  .strict();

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

async function revokeExistingVisitor(visitorToken: string | null) {
  if (!visitorToken) {
    return;
  }

  const visitor = await getVisitorByToken(visitorToken, true);

  if (visitor && visitor.consent.status !== "revoked") {
    await updateVisitorConsent({
      visitorId: visitor._id,
      status: "revoked",
    });
  }
}

function createNoStoreResponse(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(request: NextRequest) {
  if (!isAnalyticsEnabled()) {
    return createNoStoreResponse({
      success: true,
      analyticsLevel: "disabled",
    });
  }

  if (!isSameOriginRequest(request)) {
    return createNoStoreResponse({ error: "Invalid request origin." }, 403);
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return createNoStoreResponse({ error: "Invalid JSON body." }, 400);
  }

  const parsedBody = consentRequestSchema.safeParse(body);

  if (!parsedBody.success) {
    return createNoStoreResponse({ error: "Invalid consent request." }, 400);
  }

  const { analyticsLevel, page, referrer } = parsedBody.data;
  const { visitorToken } = getAnalyticsCookieTokens(request);

  try {
    if (analyticsLevel === "full") {
      const pageUrl = page ?? request.nextUrl.pathname;
      const safePage = getSafePagePath(pageUrl, request.nextUrl.origin);

      if (!safePage) {
        return createNoStoreResponse({ error: "Invalid page URL." }, 400);
      }

      const attribution = getTrafficAttribution(pageUrl, referrer ?? null);

      attribution.landingPage = safePage;

      const { visitorToken: token } = await getOrCreateVisitor({
        visitorToken: visitorToken ?? undefined,
        attribution,
      });

      const response = createNoStoreResponse({
        success: true,
        analyticsLevel: "full",
      });

      // Start a fresh session under the newly selected level.
      clearAnalyticsCookies(response);

      setAnalyticsPreferenceCookie(response, "full");
      setAnalyticsVisitorCookie(response, token);

      return response;
    }

    // Basic and Disabled do not retain a persistent visitor identity.
    await revokeExistingVisitor(visitorToken);

    const response = createNoStoreResponse({
      success: true,
      analyticsLevel,
    });

    clearAnalyticsCookies(response);
    setAnalyticsPreferenceCookie(response, analyticsLevel);

    return response;
  } catch {
    return createNoStoreResponse(
      { error: "Unable to save analytics preferences." },
      500,
    );
  }
}

function createBasicFallbackResponse(hasPreference: boolean) {
  const response = createNoStoreResponse({
    analyticsLevel: "basic",
    hasPreference,
  });

  clearAnalyticsCookies(response);
  setAnalyticsPreferenceCookie(response, "basic");

  return response;
}

export async function GET(request: NextRequest) {
  if (!isAnalyticsEnabled()) {
    return createNoStoreResponse({
      analyticsLevel: "disabled",
      hasPreference: false,
    });
  }

  const { visitorToken, analyticsLevel, hasPreference } =
    getAnalyticsCookieTokens(request);

  try {
    // A Full preference without a valid visitor identity cannot
    // enable Full analytics.
    if (analyticsLevel === "full") {
      if (!visitorToken) {
        return createBasicFallbackResponse(hasPreference);
      }

      const visitor = await getVisitorByToken(visitorToken);

      if (!visitor || visitor.consent.status !== "granted") {
        return createBasicFallbackResponse(hasPreference);
      }
    }

    return createNoStoreResponse({
      analyticsLevel,
      hasPreference,
    });
  } catch {
    return createNoStoreResponse(
      { error: "Unable to retrieve analytics preferences." },
      500,
    );
  }
}

export async function DELETE(request: NextRequest) {
  if (!isAnalyticsEnabled()) {
    return createNoStoreResponse({
      success: true,
      analyticsLevel: "disabled",
    });
  }

  if (!isSameOriginRequest(request)) {
    return createNoStoreResponse({ error: "Invalid request origin." }, 403);
  }

  const { visitorToken } = getAnalyticsCookieTokens(request);

  try {
    await revokeExistingVisitor(visitorToken);

    const response = createNoStoreResponse({
      success: true,
      analyticsLevel: "disabled",
    });

    clearAnalyticsCookies(response);
    setAnalyticsPreferenceCookie(response, "disabled");

    return response;
  } catch {
    return createNoStoreResponse(
      { error: "Unable to disable analytics." },
      500,
    );
  }
}
