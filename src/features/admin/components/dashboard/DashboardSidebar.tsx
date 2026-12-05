import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import DashboardNavigation from "./DashboardNavigation";

type DashboardSidebarProps = {
  activePath: string;
  isOpen: boolean;
  onNavigate: () => void;
};

export default function DashboardSidebar({
  activePath,
  isOpen,
  onNavigate,
}: DashboardSidebarProps) {
  return (
    <aside
      id="dashboard-sidebar"
      aria-label="Dashboard sidebar"
      className={[
        "fixed inset-y-0 left-0 z-50 flex w-68 flex-col",
        "border-r border-border bg-background",
        "transition-transform duration-300 ease-in-out",
        isOpen ? "translate-x-0" : "-translate-x-full",
        "md:translate-x-0",
      ].join(" ")}
    >
      {/* Brand */}
      <div className="flex h-20 shrink-0 items-center justify-between border-b border-border px-7">
        <Link
          href="/dashboard/overview"
          onClick={onNavigate}
          className="group flex items-center gap-3"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-foreground text-background font-display text-2xl font-bold">
            AE
          </span>

          <span className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight">
              Portfolio CMS
            </span>
            <span className="mt-0.5 text-[10px] uppercase tracking-[0.2em] text-muted">
              Administration
            </span>
          </span>
        </Link>

        <button
          type="button"
          onClick={onNavigate}
          aria-label="Close navigation"
          className="flex size-9 items-center justify-center rounded-lg text-muted transition hover:bg-surface-hover hover:text-foreground md:hidden"
        >
          <Icon name="close" />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-7">
        <p className="mb-4 px-3.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
          Workspace
        </p>

        <DashboardNavigation activePath={activePath} onNavigate={onNavigate} />
      </div>

      {/* Sidebar footer */}
      <div className="border-t border-border p-5">
        <div className="flex items-center gap-3 rounded-xl bg-surface px-3 py-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-sm font-semibold text-accent">
            AE
          </span>

          <div className="min-w-0">
            <p className="text-xs font-semibold">Portfolio Admin</p>
            <p className="mt-0.5 text-[10px] text-muted">Content management</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
