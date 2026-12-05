import "server-only";

import { cookies } from "next/headers";

import { ADMIN_SESSION_COOKIE } from "@/features/admin/constants/admin.constants";
import { getAdminFromSessionToken } from "@/features/admin/server/admin-session.service";

export async function requireAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  return getAdminFromSessionToken(token);
}
