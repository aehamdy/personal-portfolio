"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  flushAnalyticsEvents,
  trackAnalyticsEvent,
} from "../utils/analytics-client.utils";
import { useAnalyticsConsent } from "@/features/analytics/components/AnalyticsConsentProvider";
import { useReportWebVitals } from "next/web-vitals";
import { ANALYTICS_WEB_VITAL_NAMES } from "../constants/analytics.constants";

const SCROLL_MILESTONES = [25, 50, 75, 100] as const;

function isAdminPath(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

function isTrackedWebVital(
  name: string,
): name is (typeof ANALYTICS_WEB_VITAL_NAMES)[number] {
  return (ANALYTICS_WEB_VITAL_NAMES as readonly string[]).includes(name);
}

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const { consent } = useAnalyticsConsent();

  const previousPathRef = useRef<string | null>(null);
  const lastTrackedPathRef = useRef<string | null>(null);
  const trackedMilestonesRef = useRef(new Set<number>());
  const trackedWebVitalsRef = useRef(new Set<string>());

  const handleWebVital = useCallback<Parameters<typeof useReportWebVitals>[0]>(
    (metric) => {
      if (
        process.env.NODE_ENV !== "production" ||
        consent !== "full" ||
        !pathname ||
        isAdminPath(pathname)
      ) {
        return;
      }

      if (!isTrackedWebVital(metric.name)) {
        return;
      }

      if (trackedWebVitalsRef.current.has(metric.id)) {
        return;
      }

      trackedWebVitalsRef.current.add(metric.id);

      trackAnalyticsEvent(
        "web_vital",
        {
          metricId: metric.id,
          metric: metric.name,
          value: metric.value,
          rating: metric.rating,
        },
        consent,
      );
    },
    [consent, pathname],
  );

  useReportWebVitals(handleWebVital);

  // Track page views, project views, and scroll depth.
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      consent === "loading" ||
      consent === "disabled" ||
      !pathname
    ) {
      return;
    }

    if (isAdminPath(pathname)) {
      lastTrackedPathRef.current = pathname;
      trackedMilestonesRef.current.clear();
      return;
    }

    const activeConsent: "basic" | "full" = consent;
    const isNewPath = lastTrackedPathRef.current !== pathname;

    if (isNewPath) {
      const previousPath = previousPathRef.current;

      trackAnalyticsEvent("page_view", {}, activeConsent);

      if (activeConsent === "full" && pathname.startsWith("/projects/")) {
        const projectSlug = pathname.split("/").filter(Boolean)[1];

        if (projectSlug) {
          trackAnalyticsEvent(
            "project_view",
            {
              projectSlug,
              ...(previousPath ? { sourcePage: previousPath } : {}),
            },
            activeConsent,
          );
        }
      }

      previousPathRef.current = pathname;
      lastTrackedPathRef.current = pathname;
      trackedMilestonesRef.current.clear();
    }

    function handleScroll() {
      const documentElement = document.documentElement;

      const scrollableHeight =
        documentElement.scrollHeight - window.innerHeight;

      if (scrollableHeight <= 0) {
        return;
      }

      const percentage = Math.min(
        100,
        Math.round((window.scrollY / scrollableHeight) * 100),
      );

      for (const milestone of SCROLL_MILESTONES) {
        if (
          percentage >= milestone &&
          !trackedMilestonesRef.current.has(milestone)
        ) {
          trackedMilestonesRef.current.add(milestone);

          trackAnalyticsEvent(
            "scroll_depth",
            { percentage: milestone },
            activeConsent,
          );
        }
      }
    }

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [pathname, consent]);

  // Flush pending events when the page becomes hidden or is unloaded.
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      consent === "loading" ||
      consent === "disabled"
    ) {
      return;
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "hidden") {
        void flushAnalyticsEvents();
      }
    }

    function handlePageHide() {
      void flushAnalyticsEvents();
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, [consent]);

  // Reset Web Vitals deduplication when Full Analytics is not active.
  useEffect(() => {
    if (consent !== "full") {
      trackedWebVitalsRef.current.clear();
    }
  }, [consent]);

  return null;
}
