import { NextRequest, NextResponse } from "next/server";

import { ADMIN_SESSION_COOKIE } from "@/features/admin/constants/admin.constants";
import { getAdminFromSessionToken } from "@/features/admin/server/admin-session.service";

export async function GET(request: NextRequest) {
  // Keep request-specific access outside the try/catch.
  // Next.js needs to handle its prerender interruption.
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;

  if (!token) {
    return NextResponse.json(
      { admin: null },
      {
        status: 401,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  try {
    const admin = await getAdminFromSessionToken(token);

    if (!admin) {
      return NextResponse.json(
        { admin: null },
        {
          status: 401,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }

    return NextResponse.json(
      { admin },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error) {
    console.error("Admin session lookup failed:", error);

    return NextResponse.json(
      { error: "Unable to verify admin session." },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
