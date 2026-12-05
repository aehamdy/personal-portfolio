"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

import type { AdminIdentity } from "@/features/admin/types/admin.types";

import DashboardHeader from "./DashboardHeader";
import DashboardSidebar from "./DashboardSidebar";

type DashboardShellProps = {
  admin: AdminIdentity;
  children: ReactNode;
};

export default function DashboardShell({
  admin,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();

  const [sidebarState, setSidebarState] = useState({
    pathname,
    isOpen: false,
  });

  // A route change immediately makes the drawer appear closed.
  const isSidebarOpen =
    sidebarState.pathname === pathname && sidebarState.isOpen;

  function openSidebar() {
    setSidebarState({
      pathname,
      isOpen: true,
    });
  }

  function closeSidebar() {
    setSidebarState({
      pathname,
      isOpen: false,
    });
  }

  useEffect(() => {
    if (!isSidebarOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeSidebar();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSidebarOpen, pathname]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Mobile backdrop */}
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] md:hidden"
        />
      )}

      <DashboardSidebar
        activePath={pathname}
        isOpen={isSidebarOpen}
        onNavigate={closeSidebar}
      />

      {/* Main dashboard area */}
      <div className="min-h-screen md:pl-68">
        <DashboardHeader
          pathname={pathname}
          email={admin.email}
          onMenuClick={openSidebar}
        />

        <div className="min-h-[calc(100vh-5rem)]">{children}</div>
      </div>
    </div>
  );
}
