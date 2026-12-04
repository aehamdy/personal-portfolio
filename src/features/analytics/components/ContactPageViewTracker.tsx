"use client";

import { useEffect, useRef } from "react";
import { useAnalyticsConsent } from "./AnalyticsConsentProvider";
import { trackAnalyticsEvent } from "../utils/analytics-client.utils";

export default function ContactPageViewTracker() {
  const { consent } = useAnalyticsConsent();
  const hasTracked = useRef(false);

  useEffect(() => {
    if (hasTracked.current) return;

    if (consent !== "basic" && consent !== "full") {
      return;
    }

    trackAnalyticsEvent("contact_page_view", {}, consent);

    hasTracked.current = true;
  }, [consent]);

  return null;
}
