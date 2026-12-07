"use client";

import { useState } from "react";

import type { DistributionItem } from "../../types/analytics-dashboard.types";
import { formatCountryName } from "../../utils/format-analytics-location";

interface AnalyticsBreakdownPanelProps {
  title: string;
  description: string;
  tabs: {
    label: string;
    items: DistributionItem[];
  }[];
}

export default function AnalyticsBreakdownPanel({
  title,
  description,
  tabs,
}: AnalyticsBreakdownPanelProps) {
  const [activeTab, setActiveTab] = useState(0);

  const currentTab = tabs[activeTab] ?? tabs[0];

  const maxCount = Math.max(...currentTab.items.map((item) => item.count), 1);

  return (
    <section className="rounded-2xl border border-white/10 bg-white/3 p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-medium text-white">{title}</h2>
          <p className="mt-1 text-sm text-white/45">{description}</p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg bg-white/5 p-1">
          {tabs.map((tab, index) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => setActiveTab(index)}
              className={[
                "rounded-md px-3 py-1.5 text-xs transition-colors",
                activeTab === index
                  ? "bg-white/15 text-white"
                  : "text-white/45 hover:text-white/80",
              ].join(" ")}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {!currentTab || currentTab.items.length === 0 ? (
        <p className="mt-8 text-sm text-white/40">
          No data recorded for this period.
        </p>
      ) : (
        <div className="mt-7 space-y-5">
          {currentTab.items.map((item, index) => {
            const country = formatCountryName(item.label);

            return (
              <div key={`${item.label}-${index}`}>
                <div className="mb-2 flex items-center justify-between gap-4">
                  <span
                    className="min-w-0 truncate text-sm text-white/75"
                    title={country}
                  >
                    {country}
                  </span>

                  <div className="flex shrink-0 items-center gap-3 text-xs tabular-nums">
                    <span className="text-white/65">
                      {item.count.toLocaleString()}
                    </span>
                    <span className="w-12 text-right text-white/35">
                      {item.percentage}%
                    </span>
                  </div>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-white/70 transition-all"
                    style={{
                      width: `${Math.min(item.percentage, 100)}%`,
                      minWidth: item.count > 0 ? "2px" : "0",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
