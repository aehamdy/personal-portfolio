import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { ADMIN_SESSION_COOKIE } from "@/features/admin/constants/admin.constants";
import { revokeAdminSession } from "@/features/admin/server/admin-session.service";
import { isSameOriginAdminRequest } from "@/features/admin/utils/admin-request.utils";

export async function POST(request: NextRequest) {
  if (!isSameOriginAdminRequest(request)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

    if (token) {
      await revokeAdminSession(token);
    }

    const response = NextResponse.json(
      { success: true },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      },
    );

    response.cookies.set({
      name: ADMIN_SESSION_COOKIE,
      value: "",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: new Date(0),
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error("Admin logout failed:", error);

    return NextResponse.json(
      { error: "Unable to log out right now." },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
