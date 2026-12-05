"use client";

import { Icon } from "@/components/ui/icon";
import DashboardLogoutButton from "./DashboardLogoutButton";

type DashboardHeaderProps = {
  pathname: string;
  email: string;
  onMenuClick: () => void;
};

function getPageTitle(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  const currentSegment = segments.at(-1);

  if (!currentSegment || currentSegment === "dashboard") {
    return "Overview";
  }

  const navigationLabels: Record<string, string> = {
    overview: "Overview",
    projects: "Projects",
    profile: "Profile",
    services: "Services",
    skills: "Skills",
    experience: "Experience",
    settings: "Settings",
  };

  return (
    navigationLabels[currentSegment] ??
    currentSegment.charAt(0).toUpperCase() + currentSegment.slice(1)
  );
}

function getInitials(email: string) {
  return email.slice(0, 1).toUpperCase();
}

export default function DashboardHeader({
  pathname,
  email,
  onMenuClick,
}: DashboardHeaderProps) {
  const pageTitle = getPageTitle(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-border bg-background/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
      <div className="flex min-w-0 items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          aria-controls="dashboard-sidebar"
          className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border text-muted transition hover:bg-surface-hover hover:text-foreground md:hidden"
        >
          <Icon name="menu" />
        </button>

        <div className="min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
            Workspace
          </p>
          <h1 className="mt-1 truncate text-lg font-semibold tracking-tight sm:text-xl">
            {pageTitle}
          </h1>
        </div>
      </div>

      <div className="ml-4 flex shrink-0 items-center gap-3 sm:gap-5">
        <div className="hidden items-center gap-3 sm:flex">
          <span className="flex size-9 items-center justify-center rounded-full bg-accent/10 text-sm font-semibold text-accent">
            {getInitials(email)}
          </span>

          <div className="hidden min-w-0 flex-col lg:flex">
            <span className="text-xs font-semibold">Administrator</span>
            <span className="max-w-48 truncate text-[11px] text-muted">
              {email}
            </span>
          </div>
        </div>

        <div className="h-8 w-px bg-border" />

        <DashboardLogoutButton />
      </div>
    </header>
  );
}
