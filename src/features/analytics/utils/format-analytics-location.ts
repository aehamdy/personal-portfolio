export function formatCountryName(
  countryCode: string | null | undefined,
  locale = "en",
): string {
  if (!countryCode) {
    return "Unknown";
  }

  try {
    const displayNames = new Intl.DisplayNames([locale], {
      type: "region",
    });

    return displayNames.of(countryCode.toUpperCase()) ?? "Unknown";
  } catch {
    return "Unknown";
  }
}
