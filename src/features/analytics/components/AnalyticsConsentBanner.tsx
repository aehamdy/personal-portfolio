"use client";

import { useState } from "react";

import { useAnalyticsConsent } from "./AnalyticsConsentProvider";

export default function AnalyticsConsentBanner() {
  const {
    consent,
    hasPreference,
    isPreferencesOpen,
    acceptAll,
    chooseBasic,
    openPreferences,
    closePreferences,
  } = useAnalyticsConsent();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePreference(action: () => Promise<void>) {
    try {
      setIsSubmitting(true);
      setError(null);

      await action();
    } catch {
      setError("We couldn't save your preference. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (consent === "loading") {
    return null;
  }

  const showBanner = !hasPreference || isPreferencesOpen;

  if (!showBanner) {
    return null;
  }

  return (
    <section
      aria-label="Analytics privacy preferences"
      aria-live="polite"
      className="fixed bottom-5 left-5 z-100 w-[calc(100%-2.5rem)] max-w-107.5 rounded-2xl border border-white/10 bg-neutral-950/95 p-5 text-white shadow-2xl shadow-black/30 backdrop-blur-xl sm:bottom-6 sm:left-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/40">
            Analytics Settings
          </p>

          <h2 className="mt-2 text-lg font-medium tracking-tight">
            Choose your analytics level.
          </h2>
        </div>

        {isPreferencesOpen && (
          <button
            type="button"
            onClick={closePreferences}
            aria-label="Close privacy preferences"
            className="flex justify-center items-center shrink-0 size-8 text-white/55 hover:text-white hover:bg-white/10 border border-white/10 rounded-full transition-colors cursor-pointer"
          >
            <span aria-hidden="true">×</span>
          </button>
        )}
      </div>

      <p className="mt-3 text-sm leading-6 text-white/60">
        I use analytics to understand how visitors use this portfolio and
        improve their experience. Choose how analytics data is collected
      </p>

      {isPreferencesOpen && (
        <div className="mt-4 space-y-4 border-t border-white/10 pt-4">
          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-white">Basic analytics</p>

              <span className="text-xs text-white/40">
                {consent === "basic" ? "Selected" : "Available"}
              </span>
            </div>

            <p className="mt-1 text-xs leading-5 text-white/50">
              Measures website traffic and general usage patterns without
              storing a persistent visitor ID.
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-white">Full analytics</p>

              <span className="text-xs text-white/40">
                {consent === "full" ? "Selected" : "Optional"}
              </span>
            </div>

            <p className="mt-1 text-xs leading-5 text-white/50">
              Includes Basic analytics, with additional insights into
              engagement, traffic sources, and website performance.
            </p>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-xs leading-5 text-red-400">
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void handlePreference(acceptAll)}
          disabled={isSubmitting}
          className="px-5 py-2.5 font-medium text-xs text-neutral-950 bg-white hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50 transition-opacity rounded-full cursor-pointer"
        >
          {isSubmitting ? "Saving..." : "Accept all"}
        </button>

        <button
          type="button"
          onClick={() => void handlePreference(chooseBasic)}
          disabled={isSubmitting}
          className="px-5 py-2.5 text-xs font-medium text-white/75 hover:text-white hover:bg-white/10 border border-white/15 disabled:cursor-not-allowed disabled:opacity-50 rounded-full transition-colors cursor-pointer"
        >
          Basic analytics
        </button>

        <button
          type="button"
          onClick={isPreferencesOpen ? closePreferences : openPreferences}
          className="px-3 py-2.5 text-xs text-white/45 hover:text-white rounded-full transition-colors cursor-pointer"
        >
          {isPreferencesOpen ? "Hide details" : "What's included?"}
        </button>
      </div>

      <p className="mt-4 text-[11px] leading-5 text-white/35">
        You can change your preference anytime in Privacy settings.
      </p>
    </section>
  );
}
