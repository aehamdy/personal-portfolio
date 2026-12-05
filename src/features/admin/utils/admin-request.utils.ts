import "server-only";

import type { NextRequest } from "next/server";

export function isSameOriginAdminRequest(request: NextRequest): boolean {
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

export function getAdminRequestIp(request: NextRequest): string | null {
  const forwardedFor = request.headers.get("x-forwarded-for");

  const forwardedIp = forwardedFor?.split(",")[0]?.trim();

  const realIp = request.headers.get("x-real-ip")?.trim();

  return forwardedIp || realIp || null;
}
