import type { DailyPageViews } from "../../types/analytics-dashboard.types";

interface PageViewsChartProps {
  data: DailyPageViews[];
}

function formatDate(date: string): string {
  const [, month, day] = date.split("-");

  return `${day}/${month}`;
}

export default function PageViewsChart({ data }: PageViewsChartProps) {
  const maxPageViews = Math.max(...data.map((item) => item.pageViews), 1);

  const totalPageViews = data.reduce(
    (total, item) => total + item.pageViews,
    0,
  );

  return (
    <section className="rounded-2xl border border-white/10 bg-white/3 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-medium text-white">Page views</h2>

          <p className="mt-1 text-sm text-white/45">
            Daily traffic over the last 30 days
          </p>
        </div>

        <p className="text-sm text-white/55">
          {totalPageViews.toLocaleString()} total
        </p>
      </div>

      <div className="mt-8 overflow-x-auto pb-2">
        <div className="flex h-56 min-w-150 items-end gap-2 border-b border-white/10">
          {data.map((item) => {
            const height =
              item.pageViews === 0
                ? 2
                : Math.max((item.pageViews / maxPageViews) * 100, 4);

            return (
              <div
                key={item.date}
                className="group flex h-full min-w-0 flex-1 flex-col justify-end"
                title={`${item.date}: ${item.pageViews.toLocaleString()} page views`}
              >
                <div className="mb-2 text-center text-[10px] text-white/0 transition-colors group-hover:text-white/70">
                  {item.pageViews}
                </div>

                <div
                  className="w-full rounded-t-sm bg-white/70 transition-colors group-hover:bg-white"
                  style={{ height: `${height}%` }}
                />

                <span className="mt-2 text-center text-[10px] text-white/40">
                  {formatDate(item.date)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-3 text-xs text-white/35">
        Dates are displayed in Cairo local time.
      </p>
    </section>
  );
}
