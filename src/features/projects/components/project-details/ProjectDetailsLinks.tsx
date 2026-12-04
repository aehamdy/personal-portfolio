"use client";

import { Icon } from "@/components/ui/icon";
import type { ProjectLinks } from "@/features/projects/types/project.types";
import Link from "next/link";
import { useState } from "react";
import { useAnalyticsConsent } from "@/features/analytics/components/AnalyticsConsentProvider";
import { trackAnalyticsEvent } from "@/features/analytics/utils/analytics-client.utils";

type ProjectDetailsLinksProps = {
  links: ProjectLinks;
  projectSlug: string;
  variant?: "text" | "chip";
};

const linkConfig = [
  {
    id: "liveDemo",
    label: "Live Demo",
    ariaLabel: "Visit live website",
    title: "Go to live website",
    icon: "play-arrow",
  },
  {
    id: "sourceCode",
    label: "Source Code",
    ariaLabel: "Go to source code",
    title: "Check source code",
    icon: "code",
  },
  {
    id: "design",
    label: "Design",
    ariaLabel: "View project design",
    title: "View design",
    icon: "palette",
  },
] as const;

function ProjectDetailsLinks({
  links,
  projectSlug,
  variant = "text",
}: ProjectDetailsLinksProps) {
  const [copied, setCopied] = useState(false);
  const { consent } = useAnalyticsConsent();

  const projectLinks = linkConfig
    .map((config) => ({
      ...config,
      url: links[config.id],
    }))
    .filter(
      (item): item is typeof item & { url: string } =>
        typeof item.url === "string" && item.url.trim().length > 0,
    );

  const handleExternalLinkClick = (
    url: string,
    linkId: (typeof linkConfig)[number]["id"],
  ) => {
    if (consent !== "full") return;

    try {
      const destination = new URL(url);

      if (
        destination.protocol !== "http:" &&
        destination.protocol !== "https:"
      ) {
        return;
      }

      const linkType =
        linkId === "liveDemo"
          ? "live_demo"
          : linkId === "sourceCode"
            ? "source_code"
            : "other";

      trackAnalyticsEvent(
        "external_link_click",
        {
          destinationHost: destination.hostname,
          linkType,
        },
        consent,
      );
    } catch {
      // Ignore invalid external URLs.
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);

      if (consent === "full") {
        trackAnalyticsEvent(
          "project_share",
          {
            projectSlug,
            shareMethod: "copy_link",
          },
          consent,
        );
      }

      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const baseStyles =
    "inline-flex items-center gap-2 transition-all duration-normal cursor-pointer";

  const chipStyles =
    "py-1.5 sm:py-2.5 px-3 sm:px-4 text-muted hover:text-white bg-white hover:bg-[var(--project-accent)] border border-white hover:scale-95 rounded-full";

  const textStyles = "py-2 px-3 text-muted hover:text-[var(--project-accent)]";

  const linkClassName = variant === "chip" ? chipStyles : textStyles;

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
      {projectLinks.map((item) => (
        <Link
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.ariaLabel}
          title={item.title}
          className={`${baseStyles} ${linkClassName}`}
          onClick={() => handleExternalLinkClick(item.url, item.id)}
        >
          {item.label}
          <Icon name={item.icon} />
        </Link>
      ))}

      <button
        type="button"
        onClick={handleShare}
        aria-label={
          copied ? "Project page link copied" : "Copy project page link"
        }
        title="Share project"
        className={`${baseStyles} ${linkClassName}`}
      >
        {copied ? (
          <>
            Copied <Icon name="check" />
          </>
        ) : (
          <>
            Share <Icon name="copy" />
          </>
        )}
      </button>
    </div>
  );
}

export default ProjectDetailsLinks;
