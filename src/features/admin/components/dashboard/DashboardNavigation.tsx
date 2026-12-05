import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { DASHBOARD_NAVIGATION } from "@/features/admin/config/dashboard-navigation";

type DashboardNavigationProps = {
  activePath: string;
  onNavigate?: () => void;
};

export default function DashboardNavigation({
  activePath,
  onNavigate,
}: DashboardNavigationProps) {
  return (
    <nav aria-label="Dashboard navigation" className="space-y-1">
      {DASHBOARD_NAVIGATION.map((item) => {
        const isActive =
          activePath === item.href ||
          (item.href !== "/dashboard/overview" &&
            activePath.startsWith(`${item.href}/`));

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={[
              "group flex items-center gap-3 rounded-xl px-3.5 py-3",
              "text-sm font-medium transition-colors duration-200",
              isActive
                ? "bg-accent/10 text-accent"
                : "text-muted hover:bg-surface-hover hover:text-foreground",
            ].join(" ")}
          >
            <Icon
              name={item.icon}
              size="lg"
              className={
                isActive
                  ? "text-accent"
                  : "text-muted transition-colors group-hover:text-foreground"
              }
            />

            <span>{item.label}</span>

            {isActive && (
              <span
                aria-hidden="true"
                className="ml-auto size-1.5 rounded-full bg-accent"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
