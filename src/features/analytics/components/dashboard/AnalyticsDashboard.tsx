"use client";

import type {
  AnalyticsDashboardOverview,
  DistributionItem,
  EventSummary,
} from "../../types/analytics-dashboard.types";

import AnalyticsMetricCard from "./AnalyticsMetricCard";
import AnalyticsBreakdownPanel from "./AnalyticsBreakdownPanel";
import PageViewsChart from "./PageViewsChart";
import TopPagesList from "./TopPagesList";
import { formatCountryName } from "../../utils/format-analytics-location";

interface AnalyticsDashboardProps {
  overview: AnalyticsDashboardOverview;
}

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (minutes === 0) {
    return `${remainingSeconds}s`;
  }

  return `${minutes}m ${remainingSeconds}s`;
}

function formatPeriod(startDate: Date, endDate: Date): string {
  const formatter = new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Cairo",
  });

  return `${formatter.format(startDate)} – ${formatter.format(endDate)}`;
}

function SummaryCard({
  label,
  value,
  description,
}: {
  label: string;
  value: number;
  description?: string;
}) {
  return (
    <article className="rounded-xl border border-white/10 bg-white/3 p-4">
      <p className="text-xs text-white/45">{label}</p>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-white tabular-nums">
        {value.toLocaleString()}
      </p>
      {description && (
        <p className="mt-1 text-xs text-white/35">{description}</p>
      )}
    </article>
  );
}

function EventSummaryCard({
  title,
  summary,
}: {
  title: string;
  summary: EventSummary;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/3 p-4">
      <p className="text-sm text-white/50">{title}</p>
      <p className="mt-3 text-2xl font-semibold text-white tabular-nums">
        {summary.total.toLocaleString()}
      </p>
      {summary.items.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {summary.items.slice(0, 3).map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-3 text-xs"
            >
              <span className="truncate text-white/45">{item.label}</span>
              <span className="shrink-0 text-white/65">
                {item.count.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h2 className="text-xl font-semibold tracking-tight text-white">
        {title}
      </h2>
      <p className="mt-1 text-sm text-white/40">{description}</p>
    </div>
  );
}

function ProjectList({
  projects,
}: {
  projects: AnalyticsDashboardOverview["content"]["topProjects"];
}) {
  const maxViews = Math.max(...projects.map((project) => project.views), 1);

  return (
    <section className="rounded-2xl border border-white/10 bg-white/3 p-5 sm:p-6">
      <h2 className="text-lg font-medium text-white">Top projects</h2>
      <p className="mt-1 text-sm text-white/45">
        Projects receiving the most views
      </p>

      {projects.length === 0 ? (
        <p className="mt-8 text-sm text-white/40">
          No project views recorded during this period.
        </p>
      ) : (
        <div className="mt-6 space-y-5">
          {projects.map((project, index) => (
            <div key={project.slug}>
              <div className="mb-2 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-white/30">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="truncate text-sm text-white/80">
                      {project.slug}
                    </span>
                  </div>
                  <p className="mt-1 pl-7 text-xs text-white/35">
                    {project.galleryInteractions} gallery interactions
                    <span className="px-1.5">·</span>
                    {project.shares} shares
                  </p>
                </div>

                <span className="shrink-0 text-sm tabular-nums text-white/65">
                  {project.views.toLocaleString()}
                </span>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-white/70"
                  style={{
                    width: `${(project.views / maxViews) * 100}%`,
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

function WebVitalsPanel({
  vitals,
}: {
  vitals: AnalyticsDashboardOverview["webVitals"];
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/3 p-5 sm:p-6">
      <div>
        <h2 className="text-lg font-medium text-white">Web Vitals</h2>
        <p className="mt-1 text-sm text-white/45">
          Recorded Core Web Vitals and performance measurements
        </p>
      </div>

      {vitals.length === 0 ? (
        <p className="mt-8 text-sm text-white/40">
          No Web Vitals recorded during this period.
        </p>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {vitals.map((vital) => (
            <div
              key={vital.metric}
              className="rounded-xl border border-white/10 bg-white/3 p-4"
            >
              <p className="text-sm font-medium text-white">{vital.metric}</p>
              <p className="mt-3 text-2xl font-semibold text-white tabular-nums">
                {vital.average.toLocaleString(undefined, {
                  maximumFractionDigits: 2,
                })}
              </p>
              <p className="mt-1 text-xs text-white/35">
                {vital.samples} samples
              </p>

              <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-xs">
                <span className="text-emerald-400">Good {vital.good}</span>
                <span className="text-amber-400">
                  Needs work {vital.needsImprovement}
                </span>
                <span className="text-rose-400">Poor {vital.poor}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function AnalyticsDashboard({
  overview,
}: AnalyticsDashboardProps) {
  const {
    metrics,
    period,
    dailyPageViews,
    audience,
    acquisition,
    technology,
    geography,
    engagement,
    content,
    webVitals,
  } = overview;

  const contentTabs: {
    label: string;
    items: DistributionItem[];
  }[] = [
    { label: "Landing pages", items: content.landingPages },
    { label: "Exit pages", items: content.exitPages },
  ];

  const engagementTabs: {
    label: string;
    items: DistributionItem[];
  }[] = [
    { label: "Social", items: engagement.socialClicks.items },
    { label: "Contact", items: engagement.contactSubmissions.items },
    { label: "CTAs", items: engagement.ctaClicks.items },
    { label: "External links", items: engagement.externalLinkClicks.items },
    { label: "Scroll depth", items: engagement.scrollDepth },
  ];

  return (
    <div className="w-full space-y-12">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-white/45">Portfolio analytics</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
            Overview
          </h1>
          <p className="mt-2 text-sm text-white/45">
            Understand how visitors discover and interact with your portfolio.
          </p>
        </div>

        <p className="text-xs text-white/45">
          {formatPeriod(period.startDate, period.endDate)}
        </p>
      </header>

      {/* Overview metrics */}
      <section className="space-y-4">
        <SectionHeading
          title="Overview"
          description="Your portfolio's key traffic metrics"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <AnalyticsMetricCard
            label="Page views"
            metric={metrics.pageViews}
            description="vs. previous 30 days"
          />

          <AnalyticsMetricCard
            label="Sessions"
            metric={metrics.sessions}
            description="vs. previous 30 days"
          />

          <AnalyticsMetricCard
            label="Unique visitors"
            metric={metrics.uniqueVisitors}
            description="Full analytics only"
          />

          <AnalyticsMetricCard
            label="Pages per session"
            metric={metrics.pagesPerSession}
            formatValue={(value) => value.toFixed(2)}
            description="vs. previous 30 days"
          />

          <AnalyticsMetricCard
            label="Avg. session duration"
            metric={metrics.averageSessionDuration}
            formatValue={formatDuration}
            description="Observed duration"
          />
        </div>
      </section>

      <PageViewsChart data={dailyPageViews} />

      {/* Audience */}
      <section className="space-y-5">
        <SectionHeading
          title="Audience"
          description="Understand visitor volume and analytics consent levels"
        />

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Basic sessions"
            value={audience.basicSessions}
            description="Limited analytics"
          />
          <SummaryCard
            label="Full sessions"
            value={audience.fullSessions}
            description="Extended analytics"
          />
          <SummaryCard
            label="Legacy sessions"
            value={audience.legacySessions}
            description="Consent level unavailable"
          />
          <SummaryCard
            label="Unique Full visitors"
            value={audience.uniqueFullVisitors}
            description="Identifiable visitors only"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <SummaryCard label="Sessions today" value={audience.sessionsToday} />
          <SummaryCard
            label="Sessions this week"
            value={audience.sessionsThisWeek}
          />
          <SummaryCard
            label="Sessions this month"
            value={audience.sessionsThisMonth}
          />
          <SummaryCard
            label="Full visitors today"
            value={audience.fullVisitorsToday}
          />
          <SummaryCard
            label="Full visitors this week"
            value={audience.fullVisitorsThisWeek}
          />
          <SummaryCard
            label="Full visitors this month"
            value={audience.fullVisitorsThisMonth}
          />
        </div>
      </section>

      {/* Acquisition */}
      <section className="space-y-5">
        <SectionHeading
          title="Acquisition"
          description="Where your portfolio traffic comes from"
        />

        <AnalyticsBreakdownPanel
          title="Traffic sources"
          description="Source, medium, and campaign attribution"
          tabs={[
            { label: "Sources", items: acquisition.sources },
            { label: "Mediums", items: acquisition.mediums },
            { label: "Campaigns", items: acquisition.campaigns },
          ]}
        />
      </section>

      {/* Technology */}
      <section className="space-y-5">
        <SectionHeading
          title="Technology"
          description="Devices and software visitors use to access your portfolio"
        />

        <AnalyticsBreakdownPanel
          title="Technology breakdown"
          description="Explore device, browser, operating system, and viewport data"
          tabs={[
            { label: "Devices", items: technology.devices },
            { label: "Browsers", items: technology.browsers },
            { label: "Operating systems", items: technology.operatingSystems },
            { label: "Screen sizes", items: technology.viewportClasses },
          ]}
        />
      </section>

      {/* Geography */}
      <section className="space-y-5">
        <SectionHeading
          title="Geography"
          description="Where your portfolio visitors are located"
        />

        <AnalyticsBreakdownPanel
          title="Visitor locations"
          description="Location data available from the visitor's session"
          tabs={[
            {
              label: "Countries",
              items: geography.countries,
              formatLabel: formatCountryName,
            },
            {
              label: "Regions",
              items: geography.regions,
            },
            {
              label: "Cities",
              items: geography.cities,
            },
          ]}
        />
      </section>

      {/* Engagement */}
      <section className="space-y-5">
        <SectionHeading
          title="Engagement"
          description="Actions visitors take while exploring your portfolio"
        />

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Resume downloads"
            value={engagement.resumeDownloads}
          />
          <SummaryCard
            label="Social link clicks"
            value={engagement.socialClicks.total}
          />
          <SummaryCard
            label="Contact submissions"
            value={engagement.contactSubmissions.total}
          />
          <SummaryCard label="CTA clicks" value={engagement.ctaClicks.total} />
          <SummaryCard
            label="External link clicks"
            value={engagement.externalLinkClicks.total}
          />
          <SummaryCard
            label="Project shares"
            value={engagement.projectShares}
          />
          <SummaryCard
            label="Gallery interactions"
            value={engagement.galleryInteractions}
          />
        </div>

        <AnalyticsBreakdownPanel
          title="Interaction breakdown"
          description="Explore the details of visitor interactions"
          tabs={engagementTabs}
        />
      </section>

      {/* Content */}
      <section className="space-y-5">
        <SectionHeading
          title="Content"
          description="Discover which pages and projects attract attention"
        />

        <div className="grid gap-5 xl:grid-cols-2">
          <TopPagesList pages={content.topPages} />
          <ProjectList projects={content.topProjects} />
        </div>

        <AnalyticsBreakdownPanel
          title="Page entry and exit"
          description="Where sessions begin and where visitors last interacted"
          tabs={contentTabs}
        />
      </section>

      {/* Performance */}
      <section className="space-y-5">
        <SectionHeading
          title="Performance"
          description="Real-user performance measurements from recorded sessions"
        />

        <WebVitalsPanel vitals={webVitals} />
      </section>
    </div>
  );
}
