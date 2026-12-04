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
    disableAnalytics,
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
    return (
      <button
        type="button"
        onClick={openPreferences}
        className="fixed bottom-5 left-5 z-90 rounded-full border border-white/15 bg-neutral-950/90 px-4 py-2 text-xs text-white/65 shadow-lg backdrop-blur transition-colors hover:border-white/30 hover:text-white"
      >
        Privacy settings
      </button>
    );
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
            Privacy preferences
          </p>

          <h2 className="mt-2 text-lg font-medium tracking-tight">
            Your privacy matters.
          </h2>
        </div>

        {isPreferencesOpen && (
          <button
            type="button"
            onClick={closePreferences}
            aria-label="Close privacy preferences"
            className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/55 transition-colors hover:bg-white/10 hover:text-white"
          >
            <span aria-hidden="true">×</span>
          </button>
        )}
      </div>

      <p className="mt-3 text-sm leading-6 text-white/60">
        This portfolio uses analytics to understand visits, improve its content,
        and measure how well the experience works. You can choose the level of
        measurement you&apos;re comfortable with.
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
              Page views, scroll depth, device and browser information,
              approximate location when available, and basic traffic
              measurement. No persistent visitor identifier.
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
              Includes Basic analytics, plus project views, gallery
              interactions, CTA and link clicks, traffic attribution, engagement
              events, and performance metrics. Uses a persistent anonymous
              visitor identifier.
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-white">Disabled</p>

              <span className="text-xs text-white/40">
                {consent === "disabled" ? "Selected" : "Available"}
              </span>
            </div>

            <p className="mt-1 text-xs leading-5 text-white/50">
              Stops analytics collection.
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
          className="rounded-full bg-white px-5 py-2.5 text-xs font-medium text-neutral-950 transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : "Accept all"}
        </button>

        <button
          type="button"
          onClick={() => void handlePreference(chooseBasic)}
          disabled={isSubmitting}
          className="rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          Basic analytics
        </button>

        {isPreferencesOpen && (
          <button
            type="button"
            onClick={() => void handlePreference(disableAnalytics)}
            disabled={isSubmitting}
            className="cursor-pointer rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white"
          >
            Disable all
          </button>
        )}

        {!isPreferencesOpen && (
          <button
            type="button"
            onClick={openPreferences}
            className="rounded-full px-3 py-2.5 text-xs text-white/45 transition-colors hover:text-white"
          >
            Customize
          </button>
        )}
      </div>

      <p className="mt-4 text-[11px] leading-5 text-white/35">
        You can change your preference at any time through Privacy settings.
      </p>
    </section>
  );
}
