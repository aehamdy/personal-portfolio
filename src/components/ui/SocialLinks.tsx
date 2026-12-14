"use client";

import { useAnalyticsConsent } from "@/features/analytics/components/AnalyticsConsentProvider";
import { trackAnalyticsEvent } from "@/features/analytics/utils/analytics-client.utils";
import { Icon } from "./icon";

export type SocialLinkItem = {
  label: string;
  url: string;
};

type SocialLinksProps = {
  links: SocialLinkItem[];
  className?: string;
  linkClassName?: string;
};

export function getSocialPlatform(url: string) {
  try {
    const hostname = new URL(url).hostname.toLowerCase();

    if (hostname === "github.com" || hostname.endsWith(".github.com")) {
      return "github";
    }

    if (hostname === "linkedin.com" || hostname.endsWith(".linkedin.com")) {
      return "linkedin";
    }

    if (
      hostname === "twitter.com" ||
      hostname.endsWith(".twitter.com") ||
      hostname === "x.com" ||
      hostname.endsWith(".x.com")
    ) {
      return "x";
    }

    if (hostname === "instagram.com" || hostname.endsWith(".instagram.com")) {
      return "instagram";
    }

    if (hostname === "behance.net" || hostname.endsWith(".behance.net")) {
      return "behance";
    }

    if (hostname === "dribbble.com" || hostname.endsWith(".dribbble.com")) {
      return "dribbble";
    }

    return "other";
  } catch {
    return "other";
  }
}

export default function SocialLinks({
  links,
  className,
  linkClassName,
}: SocialLinksProps) {
  const { consent } = useAnalyticsConsent();

  if (links.length === 0) {
    return null;
  }

  function handleSocialLinkClick(url: string) {
    if (consent !== "full") {
      return;
    }

    trackAnalyticsEvent(
      "social_link_click",
      {
        platform: getSocialPlatform(url),
      },
      consent,
    );
  }

  return (
    <div className={className}>
      {links.map((item) => (
        <a
          key={`${item.label}-${item.url}`}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`group ${linkClassName} flex items-center gap-1`}
          onClick={() => handleSocialLinkClick(item.url)}
        >
          {item.label}

          <Icon
            name="arrow-outward"
            size="sm"
            className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5 duration-normal"
          />
        </a>
      ))}
    </div>
  );
}
