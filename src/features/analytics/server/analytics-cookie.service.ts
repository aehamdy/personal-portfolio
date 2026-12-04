import "server-only";

import type { NextRequest, NextResponse } from "next/server";

import {
  ANALYTICS_CONFIG,
  ANALYTICS_LEVELS,
} from "../constants/analytics.constants";

import type { AnalyticsLevel } from "../types/analytics.types";

const isProduction = process.env.NODE_ENV === "production";

const COOKIE_NAMES = {
  visitor: isProduction
    ? ANALYTICS_CONFIG.COOKIES.VISITOR
    : ANALYTICS_CONFIG.COOKIES.VISITOR_DEV,
  session: isProduction
    ? ANALYTICS_CONFIG.COOKIES.SESSION
    : ANALYTICS_CONFIG.COOKIES.SESSION_DEV,
  preference: isProduction
    ? ANALYTICS_CONFIG.COOKIES.PREFERENCE
    : ANALYTICS_CONFIG.COOKIES.PREFERENCE_DEV,
} as const;

const VISITOR_MAX_AGE = ANALYTICS_CONFIG.VISITOR_MAX_AGE_DAYS * 24 * 60 * 60;

const SESSION_MAX_AGE = Math.floor(ANALYTICS_CONFIG.SESSION_TIMEOUT_MS / 1000);

const PREFERENCE_MAX_AGE =
  ANALYTICS_CONFIG.PREFERENCE_MAX_AGE_DAYS * 24 * 60 * 60;

function isAnalyticsLevel(value: string): value is AnalyticsLevel {
  return (ANALYTICS_LEVELS as readonly string[]).includes(value);
}

export function getAnalyticsCookieTokens(request: NextRequest) {
  const preferenceValue =
    request.cookies.get(COOKIE_NAMES.preference)?.value ?? null;

  const hasPreference =
    preferenceValue !== null && isAnalyticsLevel(preferenceValue);

  const analyticsLevel: AnalyticsLevel = hasPreference
    ? preferenceValue
    : "basic";

  return {
    visitorToken: request.cookies.get(COOKIE_NAMES.visitor)?.value ?? null,
    sessionToken: request.cookies.get(COOKIE_NAMES.session)?.value ?? null,
    analyticsLevel,
    hasPreference,
  };
}

export function setAnalyticsPreferenceCookie(
  response: NextResponse,
  level: AnalyticsLevel,
) {
  response.cookies.set(COOKIE_NAMES.preference, level, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: PREFERENCE_MAX_AGE,
  });
}

export function setAnalyticsVisitorCookie(
  response: NextResponse,
  token: string,
) {
  response.cookies.set(COOKIE_NAMES.visitor, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: VISITOR_MAX_AGE,
  });
}

export function setAnalyticsSessionCookie(
  response: NextResponse,
  token: string,
) {
  response.cookies.set(COOKIE_NAMES.session, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

/**
 * Clears analytics identity cookies but deliberately preserves
 * the user's analytics preference.
 */
export function clearAnalyticsCookies(response: NextResponse) {
  for (const name of [COOKIE_NAMES.visitor, COOKIE_NAMES.session]) {
    response.cookies.set(name, "", {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }
}
