"use client";

import type { ReactNode } from "react";

import { useAnalyticsConsent } from "@/features/analytics/components/AnalyticsConsentProvider";
import { trackAnalyticsEvent } from "@/features/analytics/utils/analytics-client.utils";

type ResumeDownloadLinkProps = {
  href?: string;
  fileName?: string;
  label?: string;
  className?: string;
  children?: ReactNode;
};

export default function ResumeDownloadLink({
  label = "Download Resume",
  // href = "/Ahmed-Essam-Hamdy_Resume.pdf",
  href = "https://docs.google.com/document/d/1RgfsiEWWIIaEOHZqilieKGCT4JRGyNhbFDMXd4noA4A/export?format=pdf",
  fileName = "Ahmed-Essam-Resume.pdf",
  className = "inline-flex items-center gap-2 hover:text-accent transition-colors",
  children,
}: ResumeDownloadLinkProps) {
  const { consent } = useAnalyticsConsent();

  function handleDownload() {
    if (consent !== "basic" && consent !== "full") {
      return;
    }

    trackAnalyticsEvent(
      "resume_download",
      {
        format: fileName.toLowerCase().endsWith(".pdf") ? "pdf" : "other",
      },
      consent,
    );
  }

  return (
    <a
      href={href}
      download={fileName}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} (${fileName})`}
      className={className}
      onClick={handleDownload}
    >
      {children ?? <span>{label}</span>}

      <span
        aria-hidden="true"
        className="text-sm leading-none transition-transform duration-300 group-hover:translate-y-0.5"
      >
        ↓
      </span>
    </a>
  );
}
