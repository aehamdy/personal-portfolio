import type { Metadata } from "next";
import { Suspense } from "react";

import AnalyticsDashboard from "@/features/analytics/components/dashboard/AnalyticsDashboard";
import { getAnalyticsDashboardOverview } from "@/features/analytics/server/analytics-dashboard.service";

export const metadata: Metadata = {
  title: "Overview",
  description: "Portfolio analytics and administration overview.",
};

async function AnalyticsOverviewContent() {
  const overview = await getAnalyticsDashboardOverview();

  return (
    <main className="flex-1 px-6 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[1600px]">
        <AnalyticsDashboard overview={overview} />
      </div>
    </main>
  );
}

function AnalyticsOverviewFallback() {
  return (
    <main className="flex-1 px-6 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[1600px]">
        <p className="text-sm text-muted">Loading analytics overview...</p>
      </div>
    </main>
  );
}

export default function DashboardOverviewPage() {
  return (
    <Suspense fallback={<AnalyticsOverviewFallback />}>
      <AnalyticsOverviewContent />
    </Suspense>
  );
}
