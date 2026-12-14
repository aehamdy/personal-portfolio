export function isAnalyticsEnabled(): boolean {
  const enabled =
    process.env.NODE_ENV === "production" &&
    process.env.VERCEL_ENV === "production";

  console.info("[Analytics Environment]", {
    nodeEnv: process.env.NODE_ENV,
    vercelEnv: process.env.VERCEL_ENV,
    enabled,
  });

  return enabled;
}
