"use client";

import {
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
  openPreferences: () => void;
  closePreferences: () => void;
}

const AnalyticsConsentContext =
  createContext<AnalyticsConsentContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isActiveAnalyticsLevel(value: unknown): value is ActiveAnalyticsLevel {
  return value === "basic" || value === "full" || value === "disabled";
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
  const [consent, setConsent] = useState<AnalyticsConsentState>(
    process.env.NODE_ENV === "production" ? "loading" : "disabled",
  );

  const [hasPreference, setHasPreference] = useState(false);

  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);

  // Load the saved analytics preference.
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      setAnalyticsQueueLevel("disabled");
      return;
    }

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

        if (
          !isRecord(data) ||
          !isActiveAnalyticsLevel(data.analyticsLevel) ||
          typeof data.hasPreference !== "boolean"
        ) {
          throw new Error("Invalid analytics consent response.");
        }

        if (cancelled) {
          return;
        }

        const analyticsLevel = data.analyticsLevel;

        setAnalyticsQueueLevel(analyticsLevel);
        setConsent(analyticsLevel);
        setHasPreference(data.hasPreference);
      } catch {
        if (cancelled) {
          return;
        }

        // Basic Analytics is the default when no preference
        // can be retrieved.
        setAnalyticsQueueLevel("basic");
        setConsent("basic");
        setHasPreference(false);
      }
    }

    void loadConsent();

    return () => {
      cancelled = true;
    };
  }, []);

  const acceptAll = useCallback(async () => {
    if (process.env.NODE_ENV !== "production") {
      return;
    }

    // Flush already queued Basic events before switching levels.
    await flushAnalyticsEvents();

    await saveAnalyticsPreference("full");

    setAnalyticsQueueLevel("full");
    setConsent("full");
    setHasPreference(true);
    setIsPreferencesOpen(false);
  }, []);

  const chooseBasic = useCallback(async () => {
    if (process.env.NODE_ENV !== "production") {
      return;
    }

    // Immediately prevent optional events from being queued.
    clearPendingOptionalAnalyticsEvents();
    setAnalyticsQueueLevel("basic");

    await saveAnalyticsPreference("basic");

    setConsent("basic");
    setHasPreference(true);
    setIsPreferencesOpen(false);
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
      openPreferences,
      closePreferences,
    }),
    [
      consent,
      hasPreference,
      isPreferencesOpen,
      acceptAll,
      chooseBasic,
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
