import { redirect } from "next/navigation";

import AdminLoginForm from "@/features/admin/components/auth/AdminLoginForm";
import { requireAdmin } from "@/features/admin/server/require-admin";

export default async function LoginPage() {
  const admin = await requireAdmin();

  if (admin) {
    redirect("/dashboard/overview");
  }

  return <AdminLoginForm />;
}
