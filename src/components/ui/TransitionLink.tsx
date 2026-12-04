"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { navItems } from "@/config/navItems";
import { usePageTransition } from "@/components/providers/PageTransitionProvider";
import { useAnalyticsConsent } from "@/features/analytics/components/AnalyticsConsentProvider";
import { trackAnalyticsEvent } from "@/features/analytics/utils/analytics-client.utils";

type TransitionLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
  analyticsId?: string;
};

function resolvePageLabel(href: string): string {
  const pathname = href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";

  const navItem = navItems.find((item) => item.to === pathname);

  if (navItem) return navItem.label;

  const lastSegment = pathname.split("/").filter(Boolean).pop();

  if (!lastSegment) return "Home";

  return decodeURIComponent(lastSegment)
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function TransitionLink({
  href,
  onClick,
  target,
  analyticsId,
  ...props
}: TransitionLinkProps) {
  const { navigate } = usePageTransition();
  const { consent } = useAnalyticsConsent();

  return (
    <Link
      {...props}
      href={href}
      target={target}
      onClick={(event) => {
        onClick?.(event);

        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          target === "_blank"
        ) {
          return;
        }

        // Track only explicitly designated CTAs under Full analytics.
        if (analyticsId && consent === "full") {
          trackAnalyticsEvent(
            "cta_click",
            {
              ctaId: analyticsId,
              ...(href.startsWith("/") && !href.startsWith("//")
                ? { destination: href }
                : {}),
            },
            consent,
          );
        }

        event.preventDefault();
        navigate(href, resolvePageLabel(href));
      }}
    />
  );
}
