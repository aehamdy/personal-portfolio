import type { AnalyticsMetric } from "../../types/analytics-dashboard.types";

interface AnalyticsMetricCardProps {
  label: string;
  metric: AnalyticsMetric;
  formatValue?: (value: number) => string;
  description: string;
}

function formatChange(changePercentage: number | null): string {
  if (changePercentage === null) {
    return "New";
  }

  if (changePercentage === 0) {
    return "No change";
  }

  return `${changePercentage > 0 ? "+" : ""}${changePercentage}%`;
}

export default function AnalyticsMetricCard({
  label,
  metric,
  formatValue = (value) => value.toLocaleString(),
  description,
}: AnalyticsMetricCardProps) {
  const isPositive = (metric.changePercentage ?? 0) > 0;
  const isNegative = (metric.changePercentage ?? 0) < 0;

  return (
    <article className="rounded-2xl border border-white/10 bg-white/3 p-5">
      <p className="text-sm text-white/55">{label}</p>

      <p className="mt-4 text-3xl font-semibold tracking-tight text-white">
        {formatValue(metric.value)}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <span
          className={[
            "font-medium",
            isPositive
              ? "text-emerald-400"
              : isNegative
                ? "text-rose-400"
                : "text-white/55",
          ].join(" ")}
        >
          {formatChange(metric.changePercentage)}
        </span>

        <span className="text-white/40">{description}</span>
      </div>
    </article>
  );
}
