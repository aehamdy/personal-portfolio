import { NextRequest, NextResponse } from "next/server";

import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_DURATION_SECONDS,
} from "@/features/admin/constants/admin.constants";
import { adminLoginSchema } from "@/features/admin/schemas/admin-auth.schema";
import { authenticateAdmin } from "@/features/admin/server/admin-auth.service";
import { consumeAdminLoginAttempt } from "@/features/admin/server/admin-rate-limit.service";
import { createAdminSession } from "@/features/admin/server/admin-session.service";
import {
  getAdminRequestIp,
  isSameOriginAdminRequest,
} from "@/features/admin/utils/admin-request.utils";

const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password.";

export async function POST(request: NextRequest) {
  if (!isSameOriginAdminRequest(request)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const body: unknown = await request.json().catch(() => null);
    const parsed = adminLoginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid email and password." },
        { status: 400 },
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const ip = getAdminRequestIp(request);

    const rateLimits = await Promise.all([
      consumeAdminLoginAttempt(`email:${email}`, 5),
      ...(ip ? [consumeAdminLoginAttempt(`ip:${ip}`, 30)] : []),
    ]);

    const blockedLimit = rateLimits.find((result) => !result.allowed);

    if (blockedLimit) {
      const response = NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        { status: 429 },
      );

      response.headers.set(
        "Retry-After",
        String(blockedLimit.retryAfterSeconds),
      );
      response.headers.set("Cache-Control", "no-store");

      return response;
    }

    const admin = await authenticateAdmin({
      email,
      password: parsed.data.password,
    });

    if (!admin) {
      return NextResponse.json(
        { error: INVALID_CREDENTIALS_MESSAGE },
        {
          status: 401,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }

    const session = await createAdminSession(admin.id);

    const response = NextResponse.json(
      {
        admin,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      },
    );

    response.cookies.set({
      name: ADMIN_SESSION_COOKIE,
      value: session.token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: session.expiresAt,
      maxAge: ADMIN_SESSION_DURATION_SECONDS,
    });

    return response;
  } catch (error) {
    console.error("Admin login failed:", error);

    return NextResponse.json(
      { error: "Unable to log in right now. Please try again." },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
