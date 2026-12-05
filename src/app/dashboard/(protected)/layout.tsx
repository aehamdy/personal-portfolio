import { redirect } from "next/navigation";

import DashboardShell from "@/features/admin/components/dashboard/DashboardShell";
import { requireAdmin } from "@/features/admin/server/require-admin";
import ROUTES from "@/config/routes";

type DashboardLayoutProps = {
  children: React.ReactNode;
};

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect(ROUTES.login);
  }

  return <DashboardShell admin={admin}>{children}</DashboardShell>;
}
