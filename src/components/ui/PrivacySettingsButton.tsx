"use client";

import { useAnalyticsConsent } from "@/features/analytics/components/AnalyticsConsentProvider";

function PrivacySettingsButton() {
  const { openPreferences } = useAnalyticsConsent();

  return (
    <button
      type="button"
      onClick={openPreferences}
      className="uppercase transition-colors hover:text-accent cursor-pointer"
    >
      Privacy settings
    </button>
  );
}

export default PrivacySettingsButton;
