import type { IconName } from "@/components/ui/icon";

export type DashboardNavigationItem = {
  label: string;
  href: string;
  icon: IconName;
};

export const DASHBOARD_NAVIGATION: DashboardNavigationItem[] = [
  {
    label: "Overview",
    href: "/dashboard/overview",
    icon: "dashboard",
  },
  {
    label: "Projects",
    href: "/dashboard/projects",
    icon: "projects",
  },
  {
    label: "Profile",
    href: "/dashboard/profile",
    icon: "profile",
  },
  {
    label: "Services",
    href: "/dashboard/services",
    icon: "services",
  },
  {
    label: "Skills",
    href: "/dashboard/skills",
    icon: "code",
  },
  {
    label: "Experience",
    href: "/dashboard/experience",
    icon: "experience",
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: "settings",
  },
];
