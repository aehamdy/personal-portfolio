"use client";

import {
  clearAllAnalyticsEvents,
  clearPendingOptionalAnalyticsEvents,
  flushAnalyticsEvents,
  setAnalyticsQueueLevel,
} from "@/features/analytics/utils/analytics-client.utils";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type AnalyticsConsentState = "loading" | "basic" | "full" | "disabled";

type ActiveAnalyticsLevel = Exclude<AnalyticsConsentState, "loading">;

interface AnalyticsConsentContextValue {
  consent: AnalyticsConsentState;
  hasPreference: boolean;
  isPreferencesOpen: boolean;
  acceptAll: () => Promise<void>;
  chooseBasic: () => Promise<void>;
  disableAnalytics: () => Promise<void>;
  openPreferences: () => void;
  closePreferences: () => void;
}

const AnalyticsConsentContext =
  createContext<AnalyticsConsentContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function saveAnalyticsPreference(analyticsLevel: ActiveAnalyticsLevel) {
  const response = await fetch("/api/v1/analytics/consent", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      analyticsLevel,
      page: window.location.href,
      referrer: document.referrer || null,
    }),
  });

  if (!response.ok) {
    throw new Error("Unable to save analytics preferences.");
  }

  const data: unknown = await response.json();

  if (!isRecord(data) || data.analyticsLevel !== analyticsLevel) {
    throw new Error("The server did not confirm the requested preference.");
  }
}

export function AnalyticsConsentProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [consent, setConsent] = useState<AnalyticsConsentState>("loading");

  const [hasPreference, setHasPreference] = useState(false);

  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadConsent() {
      try {
        const response = await fetch("/api/v1/analytics/consent", {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load analytics preferences.");
        }

        const data: unknown = await response.json();

        if (!isRecord(data)) {
          throw new Error("Invalid analytics preferences response.");
        }

        const analyticsLevel: ActiveAnalyticsLevel =
          data.analyticsLevel === "full" || data.analyticsLevel === "disabled"
            ? data.analyticsLevel
            : "basic";

        const preferenceExists = data.hasPreference === true;

        if (!cancelled) {
          setAnalyticsQueueLevel(analyticsLevel);
          setConsent(analyticsLevel);
          setHasPreference(preferenceExists);
        }
      } catch {
        if (!cancelled) {
          // Fail closed: use Basic tracking if the preference
          // cannot be retrieved.
          setAnalyticsQueueLevel("basic");
          setConsent("basic");
          setHasPreference(false);
        }
      }
    }

    void loadConsent();

    return () => {
      cancelled = true;
    };
  }, []);

  const acceptAll = useCallback(async () => {
    // Flush already queued Basic events before switching levels.
    await flushAnalyticsEvents();

    await saveAnalyticsPreference("full");

    setAnalyticsQueueLevel("full");
    setConsent("full");
    setHasPreference(true);
    setIsPreferencesOpen(false);
  }, []);

  const chooseBasic = useCallback(async () => {
    // Immediately prevent optional events from being queued.
    clearPendingOptionalAnalyticsEvents();
    setAnalyticsQueueLevel("basic");

    await saveAnalyticsPreference("basic");

    setConsent("basic");
    setHasPreference(true);
    setIsPreferencesOpen(false);
  }, []);

  const disableAnalytics = useCallback(async () => {
    // Stop all tracking immediately, including Basic events.
    clearAllAnalyticsEvents();
    setAnalyticsQueueLevel("disabled");

    setConsent("disabled");

    try {
      const response = await fetch("/api/v1/analytics/consent", {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to disable analytics.");
      }

      const data: unknown = await response.json();

      if (!isRecord(data) || data.analyticsLevel !== "disabled") {
        throw new Error("The server did not confirm Disabled.");
      }

      setHasPreference(true);
      setIsPreferencesOpen(false);
    } catch (error) {
      // Keep tracking disabled locally. Do not resume collection
      // just because the server request failed.
      throw error;
    }
  }, []);

  const openPreferences = useCallback(() => {
    setIsPreferencesOpen(true);
  }, []);

  const closePreferences = useCallback(() => {
    setIsPreferencesOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      consent,
      hasPreference,
      isPreferencesOpen,
      acceptAll,
      chooseBasic,
      disableAnalytics,
      openPreferences,
      closePreferences,
    }),
    [
      consent,
      hasPreference,
      isPreferencesOpen,
      acceptAll,
      chooseBasic,
      disableAnalytics,
      openPreferences,
      closePreferences,
    ],
  );

  return (
    <AnalyticsConsentContext.Provider value={value}>
      {children}
    </AnalyticsConsentContext.Provider>
  );
}

export function useAnalyticsConsent() {
  const context = useContext(AnalyticsConsentContext);

  if (!context) {
    throw new Error(
      "useAnalyticsConsent must be used inside AnalyticsConsentProvider.",
    );
  }

  return context;
}
