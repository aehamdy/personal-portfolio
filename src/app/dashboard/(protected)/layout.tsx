import { redirect } from "next/navigation";
import { requireAdmin } from "@/features/admin/server/require-admin";

type DashboardLayoutProps = {
  children: React.ReactNode;
};

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen">
      {/* Dashboard sidebar */}
      {/* Dashboard header */}

      <main>{children}</main>
    </div>
  );
}
