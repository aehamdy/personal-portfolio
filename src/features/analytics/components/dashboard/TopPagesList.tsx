import type { TopPage } from "../../types/analytics-dashboard.types";

interface TopPagesListProps {
  pages: TopPage[];
}

export default function TopPagesList({ pages }: TopPagesListProps) {
  const maxPageViews = Math.max(...pages.map((page) => page.pageViews), 1);

  return (
    <section className="rounded-2xl border border-white/10 bg-white/3 p-5 sm:p-6">
      <div>
        <h2 className="text-lg font-medium text-white">Top pages</h2>

        <p className="mt-1 text-sm text-white/45">
          Most visited pages during this period
        </p>
      </div>

      {pages.length === 0 ? (
        <p className="mt-8 text-sm text-white/45">
          No page views recorded during this period.
        </p>
      ) : (
        <div className="mt-6 space-y-5">
          {pages.map((page, index) => (
            <div key={page.page}>
              <div className="mb-2 flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="text-xs text-white/35">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span
                    className="truncate text-sm text-white/80"
                    title={page.page}
                  >
                    {page.page}
                  </span>
                </div>

                <span className="shrink-0 text-sm tabular-nums text-white/60">
                  {page.pageViews.toLocaleString()}
                </span>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-white/70"
                  style={{
                    width: `${(page.pageViews / maxPageViews) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
