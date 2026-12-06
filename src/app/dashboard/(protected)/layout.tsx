import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import ROUTES from "@/config/routes";
import DashboardShell from "@/features/admin/components/dashboard/DashboardShell";
import { requireAdmin } from "@/features/admin/server/require-admin";

type DashboardLayoutProps = {
  children: React.ReactNode;
};

async function AuthenticatedDashboard({ children }: DashboardLayoutProps) {
  // Session validation must happen at request time.
  await connection();

  const admin = await requireAdmin();

  if (!admin) {
    redirect(ROUTES.login);
  }

  return <DashboardShell admin={admin}>{children}</DashboardShell>;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <p className="text-sm text-muted">Loading dashboard...</p>
        </div>
      }
    >
      <AuthenticatedDashboard>{children}</AuthenticatedDashboard>
    </Suspense>
  );
}
