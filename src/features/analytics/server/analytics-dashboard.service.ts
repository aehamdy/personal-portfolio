import "server-only";

import { connectToDatabase } from "@/lib/db/connection";
import { connection } from "next/server";
import AnalyticsEventModel from "../models/analytics-event.model";
import AnalyticsSessionModel from "../models/analytics-session.model";

import type {
  AnalyticsDashboardOverview,
  AnalyticsMetric,
  DailyPageViews,
  DistributionItem,
  TopPage,
  TopProject,
  WebVitalSummary,
} from "../types/analytics-dashboard.types";

const REPORTING_PERIOD_DAYS = 30;
const DAY_IN_MS = 24 * 60 * 60 * 1000;
const REPORTING_TIMEZONE = "Africa/Cairo";

interface AverageAggregationResult {
  averagePagesPerSession: number | null;
  averageSessionDuration: number | null;
}

interface AverageResult {
  averagePagesPerSession: number;
  averageSessionDuration: number;
}

interface DailyPageViewResult {
  _id: string;
  pageViews: number;
}

interface TopPageResult {
  _id: string;
  pageViews: number;
}

interface DistributionResult {
  _id: string | number | null;
  count: number;
}

interface EventCountResult {
  total: number;
  items: DistributionItem[];
}

interface AcquisitionResult {
  _id: {
    source: string | null;
    medium: string | null;
    campaign: string | null;
    referrerDomain: string | null;
  };
  count: number;
}

interface TopProjectResult {
  _id: string;
  count: number;
}

interface WebVitalResult {
  _id: string;
  average: number;
  good: number;
  needsImprovement: number;
  poor: number;
  samples: number;
}

interface SessionDateParts {
  year: number;
  month: number;
  day: number;
}

const ADMIN_PAGE_PATTERN = /^\/admin(?:\/|$)/;

function getPublicSessionMatch(startDate: Date, endDate: Date) {
  return {
    startedAt: { $gte: startDate, $lt: endDate },
    landingPage: { $not: ADMIN_PAGE_PATTERN },
  };
}

function getPublicEventMatch(name: string, startDate: Date, endDate: Date) {
  return {
    name,
    occurredAt: { $gte: startDate, $lt: endDate },
    page: { $not: ADMIN_PAGE_PATTERN },
  };
}

function getPercentageChange(current: number, previous: number): number | null {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }

  return Number((((current - previous) / previous) * 100).toFixed(1));
}

function createMetric(value: number, previousValue: number): AnalyticsMetric {
  return {
    value,
    previousValue,
    changePercentage: getPercentageChange(value, previousValue),
  };
}

function getDateParts(date: Date): SessionDateParts {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: REPORTING_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  return {
    year: Number(parts.find((part) => part.type === "year")?.value),
    month: Number(parts.find((part) => part.type === "month")?.value),
    day: Number(parts.find((part) => part.type === "day")?.value),
  };
}

function getDateKey(date: Date): string {
  const { year, month, day } = getDateParts(date);

  return [
    year,
    String(month).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("-");
}

function getTimezoneOffset(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: REPORTING_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, Number(part.value)]),
  );

  const localAsUtc = Date.UTC(
    values.year,
    values.month - 1,
    values.day,
    values.hour,
    values.minute,
    values.second,
  );

  return localAsUtc - date.getTime();
}

function getZonedMidnight(year: number, month: number, day: number): Date {
  const utcGuess = new Date(Date.UTC(year, month - 1, day));
  const offset = getTimezoneOffset(utcGuess);

  return new Date(utcGuess.getTime() - offset);
}

function getReportingWindows(now: Date) {
  const { year, month, day } = getDateParts(now);

  const today = getZonedMidnight(year, month, day);

  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();

  // Monday is the first day of the reporting week.
  const daysSinceMonday = (weekday + 6) % 7;

  const weekDate = new Date(Date.UTC(year, month - 1, day - daysSinceMonday));

  const week = getZonedMidnight(
    weekDate.getUTCFullYear(),
    weekDate.getUTCMonth() + 1,
    weekDate.getUTCDate(),
  );

  const monthStart = getZonedMidnight(year, month, 1);

  return {
    today,
    week,
    month: monthStart,
  };
}

function getDistributionItems(
  results: DistributionResult[],
): DistributionItem[] {
  const total = results.reduce((sum, item) => sum + item.count, 0);

  return results.map((item) => {
    const label =
      item._id === null || item._id === "" ? "Unknown" : String(item._id);

    return {
      label,
      count: item.count,
      percentage:
        total > 0 ? Number(((item.count / total) * 100).toFixed(1)) : 0,
    };
  });
}

async function getDistribution(
  field: string,
  startDate: Date,
  endDate: Date,
  limit = 10,
): Promise<DistributionItem[]> {
  const results = await AnalyticsSessionModel.aggregate<DistributionResult>([
    {
      $match: {
        ...getPublicSessionMatch(startDate, endDate),
        ...(field === "exitPage"
          ? { exitPage: { $not: ADMIN_PAGE_PATTERN } }
          : {}),
      },
    },
    {
      $group: {
        _id: {
          $cond: [
            {
              $or: [
                { $eq: [{ $ifNull: [`$${field}`, null] }, null] },
                { $eq: [`$${field}`, ""] },
              ],
            },
            "Unknown",
            `$${field}`,
          ],
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
    { $limit: limit },
  ]).exec();

  return getDistributionItems(results);
}

async function getEventDistribution(
  eventName: string,
  property: string,
  startDate: Date,
  endDate: Date,
  limit = 10,
): Promise<EventCountResult> {
  const match = getPublicEventMatch(eventName, startDate, endDate);

  const [total, results] = await Promise.all([
    AnalyticsEventModel.countDocuments(match).exec(),

    AnalyticsEventModel.aggregate<DistributionResult>([
      { $match: match },
      {
        $group: {
          _id: {
            $cond: [
              {
                $or: [
                  {
                    $eq: [{ $ifNull: [`$properties.${property}`, null] }, null],
                  },
                  { $eq: [`$properties.${property}`, ""] },
                ],
              },
              "Unknown",
              `$properties.${property}`,
            ],
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: limit },
    ]).exec(),
  ]);

  return {
    total,
    items: getDistributionItems(results),
  };
}

async function getEventCount(
  eventName: string,
  startDate: Date,
  endDate: Date,
): Promise<number> {
  return AnalyticsEventModel.countDocuments(
    getPublicEventMatch(eventName, startDate, endDate),
  ).exec();
}

async function getPageViewCount(
  startDate: Date,
  endDate: Date,
): Promise<number> {
  return getEventCount("page_view", startDate, endDate);
}

async function getSessionCount(
  startDate: Date,
  endDate: Date,
): Promise<number> {
  return AnalyticsSessionModel.countDocuments(
    getPublicSessionMatch(startDate, endDate),
  ).exec();
}

async function getUniqueVisitorCount(
  startDate: Date,
  endDate: Date,
): Promise<number> {
  const visitorIds = await AnalyticsSessionModel.distinct("visitorId", {
    analyticsLevel: "full",
    visitorId: { $ne: null },
    ...getPublicSessionMatch(startDate, endDate),
  }).exec();

  return visitorIds.length;
}

async function getSessionAverages(
  startDate: Date,
  endDate: Date,
): Promise<AverageResult> {
  const [result] =
    await AnalyticsSessionModel.aggregate<AverageAggregationResult>([
      {
        $match: getPublicSessionMatch(startDate, endDate),
      },
      {
        $project: {
          pageViews: 1,
          observedDuration: {
            $max: [
              0,
              {
                $subtract: [
                  { $ifNull: ["$endedAt", "$lastActivityAt"] },
                  "$startedAt",
                ],
              },
            ],
          },
        },
      },
      {
        $group: {
          _id: null,
          averagePagesPerSession: { $avg: "$pageViews" },
          averageSessionDuration: { $avg: "$observedDuration" },
        },
      },
    ]).exec();

  return {
    averagePagesPerSession: result?.averagePagesPerSession ?? 0,
    averageSessionDuration: result?.averageSessionDuration ?? 0,
  };
}

async function getDailyPageViews(
  startDate: Date,
  endDate: Date,
): Promise<DailyPageViewResult[]> {
  return AnalyticsEventModel.aggregate<DailyPageViewResult>([
    {
      $match: getPublicEventMatch("page_view", startDate, endDate),
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$occurredAt",
            timezone: REPORTING_TIMEZONE,
          },
        },
        pageViews: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]).exec();
}

function getDailyPageViewSeries(
  results: DailyPageViewResult[],
  startDate: Date,
  endDate: Date,
): DailyPageViews[] {
  const countsByDate = new Map(
    results.map((result) => [result._id, result.pageViews]),
  );

  const dailyPageViews: DailyPageViews[] = [];

  const startDateKey = getDateKey(startDate);
  const endDateKey = getDateKey(endDate);

  const [startYear, startMonth, startDay] = startDateKey.split("-").map(Number);

  const current = new Date(Date.UTC(startYear, startMonth - 1, startDay));

  while (true) {
    const date = [
      current.getUTCFullYear(),
      String(current.getUTCMonth() + 1).padStart(2, "0"),
      String(current.getUTCDate()).padStart(2, "0"),
    ].join("-");

    if (date > endDateKey) {
      break;
    }

    dailyPageViews.push({
      date,
      pageViews: countsByDate.get(date) ?? 0,
    });

    current.setUTCDate(current.getUTCDate() + 1);
  }

  return dailyPageViews;
}

async function getTopPages(startDate: Date, endDate: Date): Promise<TopPage[]> {
  const results = await AnalyticsEventModel.aggregate<TopPageResult>([
    {
      $match: getPublicEventMatch("page_view", startDate, endDate),
    },
    {
      $group: {
        _id: "$page",
        pageViews: { $sum: 1 },
      },
    },
    { $sort: { pageViews: -1 } },
    { $limit: 5 },
  ]).exec();

  return results.map((result) => ({
    page: result._id,
    pageViews: result.pageViews,
  }));
}

function classifyTrafficSource(
  source: string | null,
  medium: string | null,
  referrerDomain: string | null,
): string {
  const normalizedSource = source?.trim().toLowerCase();
  const normalizedMedium = medium?.trim().toLowerCase();
  const domain = referrerDomain
    ?.trim()
    .toLowerCase()
    .replace(/^www\./, "");

  const isDevelopmentDomain = Boolean(
    domain &&
    (domain === "localhost" ||
      domain.endsWith(".localhost") ||
      domain === "127.0.0.1" ||
      domain === "::1" ||
      domain === "0.0.0.0"),
  );

  if (isDevelopmentDomain) {
    return "Development";
  }

  if (normalizedSource) {
    if (
      normalizedSource.includes("linkedin") ||
      normalizedSource === "lnkd.in"
    ) {
      return "LinkedIn";
    }

    if (["x", "twitter", "t.co"].includes(normalizedSource)) {
      return "X / Twitter";
    }

    if (normalizedSource.includes("github")) {
      return "GitHub";
    }

    if (
      normalizedMedium === "organic" ||
      ["google", "bing", "yahoo", "duckduckgo"].includes(normalizedSource)
    ) {
      return "Organic Search";
    }

    return normalizedSource
      .split(/[._-]/)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  }

  if (normalizedMedium === "organic") {
    return "Organic Search";
  }

  if (!domain) {
    return "Unattributed / No referrer";
  }

  if (domain.includes("linkedin.com") || domain === "lnkd.in") {
    return "LinkedIn";
  }

  if (domain === "x.com" || domain === "twitter.com" || domain === "t.co") {
    return "X / Twitter";
  }

  if (domain === "github.com") {
    return "GitHub";
  }

  if (
    [
      "google.com",
      "google.co.uk",
      "google.com.eg",
      "bing.com",
      "search.yahoo.com",
      "duckduckgo.com",
    ].includes(domain)
  ) {
    return "Organic Search";
  }

  return "Referral";
}

async function getAcquisitionSummary(startDate: Date, endDate: Date) {
  const results = await AnalyticsSessionModel.aggregate<AcquisitionResult>([
    {
      $match: getPublicSessionMatch(startDate, endDate),
    },
    {
      $group: {
        _id: {
          source: "$source",
          medium: "$medium",
          campaign: "$campaign",
          referrerDomain: "$referrerDomain",
        },
        count: { $sum: 1 },
      },
    },
  ]).exec();

  const sourceCounts = new Map<string, number>();
  const mediumCounts = new Map<string, number>();
  const campaignCounts = new Map<string, number>();

  for (const result of results) {
    const { source, medium, campaign, referrerDomain } = result._id;

    const sourceLabel = classifyTrafficSource(source, medium, referrerDomain);

    sourceCounts.set(
      sourceLabel,
      (sourceCounts.get(sourceLabel) ?? 0) + result.count,
    );

    const mediumLabel = medium || "Unknown";
    mediumCounts.set(
      mediumLabel,
      (mediumCounts.get(mediumLabel) ?? 0) + result.count,
    );

    const campaignLabel = campaign || "No campaign";
    campaignCounts.set(
      campaignLabel,
      (campaignCounts.get(campaignLabel) ?? 0) + result.count,
    );
  }

  function toItems(counts: Map<string, number>): DistributionItem[] {
    const total = [...counts.values()].reduce((sum, count) => sum + count, 0);

    return [...counts.entries()]
      .map(([label, count]) => ({
        label,
        count,
        percentage: total > 0 ? Number(((count / total) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  return {
    sources: toItems(sourceCounts),
    mediums: toItems(mediumCounts),
    campaigns: toItems(campaignCounts),
  };
}

async function getAudienceSummary(
  now: Date,
  periodStart: Date,
  periodEnd: Date,
) {
  const windows = getReportingWindows(now);

  const [
    basicSessions,
    fullSessions,
    legacySessions,
    uniqueFullVisitors,
    sessionsToday,
    sessionsThisWeek,
    sessionsThisMonth,
    fullVisitorsToday,
    fullVisitorsThisWeek,
    fullVisitorsThisMonth,
  ] = await Promise.all([
    // Basic analytics sessions.
    AnalyticsSessionModel.countDocuments({
      ...getPublicSessionMatch(periodStart, periodEnd),
      analyticsLevel: "basic",
    }).exec(),

    // Full analytics sessions.
    AnalyticsSessionModel.countDocuments({
      ...getPublicSessionMatch(periodStart, periodEnd),
      analyticsLevel: "full",
    }).exec(),

    // Legacy sessions created before analytics levels existed.
    AnalyticsSessionModel.countDocuments({
      ...getPublicSessionMatch(periodStart, periodEnd),
      analyticsLevel: { $exists: false },
    }).exec(),

    getUniqueVisitorCount(periodStart, periodEnd),

    getSessionCount(windows.today, now),
    getSessionCount(windows.week, now),
    getSessionCount(windows.month, now),

    getUniqueVisitorCount(windows.today, now),
    getUniqueVisitorCount(windows.week, now),
    getUniqueVisitorCount(windows.month, now),
  ]);

  return {
    basicSessions,
    fullSessions,
    legacySessions,
    uniqueFullVisitors,
    sessionsToday,
    sessionsThisWeek,
    sessionsThisMonth,
    fullVisitorsToday,
    fullVisitorsThisWeek,
    fullVisitorsThisMonth,
  };
}

async function getTopProjects(
  startDate: Date,
  endDate: Date,
): Promise<TopProject[]> {
  const projectEvents = [
    "project_view",
    "project_gallery_interaction",
    "project_share",
  ] as const;

  const results = await Promise.all(
    projectEvents.map((name) =>
      AnalyticsEventModel.aggregate<TopProjectResult>([
        {
          $match: {
            name,
            occurredAt: { $gte: startDate, $lt: endDate },
            "properties.projectSlug": { $type: "string" },
            page: { $not: ADMIN_PAGE_PATTERN },
          },
        },
        {
          $group: {
            _id: "$properties.projectSlug",
            count: { $sum: 1 },
          },
        },
      ]).exec(),
    ),
  );

  const [views, galleries, shares] = results;

  const projects = new Map<string, TopProject>();

  for (const item of views) {
    projects.set(item._id, {
      slug: item._id,
      views: item.count,
      galleryInteractions: 0,
      shares: 0,
    });
  }

  for (const item of galleries) {
    const project = projects.get(item._id) ?? {
      slug: item._id,
      views: 0,
      galleryInteractions: 0,
      shares: 0,
    };

    project.galleryInteractions = item.count;
    projects.set(item._id, project);
  }

  for (const item of shares) {
    const project = projects.get(item._id) ?? {
      slug: item._id,
      views: 0,
      galleryInteractions: 0,
      shares: 0,
    };

    project.shares = item.count;
    projects.set(item._id, project);
  }

  return [...projects.values()].sort((a, b) => b.views - a.views).slice(0, 5);
}

async function getWebVitals(
  startDate: Date,
  endDate: Date,
): Promise<WebVitalSummary[]> {
  const results = await AnalyticsEventModel.aggregate<WebVitalResult>([
    {
      $match: {
        name: "web_vital",
        occurredAt: { $gte: startDate, $lt: endDate },
        "properties.metric": { $type: "string" },
        "properties.value": { $type: "number" },
        page: { $not: ADMIN_PAGE_PATTERN },
      },
    },
    {
      $group: {
        _id: "$properties.metric",
        average: { $avg: "$properties.value" },
        good: {
          $sum: {
            $cond: [{ $eq: ["$properties.rating", "good"] }, 1, 0],
          },
        },
        needsImprovement: {
          $sum: {
            $cond: [{ $eq: ["$properties.rating", "needs-improvement"] }, 1, 0],
          },
        },
        poor: {
          $sum: {
            $cond: [{ $eq: ["$properties.rating", "poor"] }, 1, 0],
          },
        },
        samples: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]).exec();

  return results.map((result) => ({
    metric: result._id,
    average: Number(result.average.toFixed(2)),
    good: result.good,
    needsImprovement: result.needsImprovement,
    poor: result.poor,
    samples: result.samples,
  }));
}

async function getLandingAndExitPages(startDate: Date, endDate: Date) {
  const [landingPages, exitPages] = await Promise.all([
    getDistribution("landingPage", startDate, endDate),
    getDistribution("exitPage", startDate, endDate),
  ]);

  return { landingPages, exitPages };
}

export async function getAnalyticsDashboardOverview(): Promise<AnalyticsDashboardOverview> {
  await connection();

  await connectToDatabase();

  const endDate = new Date();

  const currentPeriodStart = new Date(
    endDate.getTime() - REPORTING_PERIOD_DAYS * DAY_IN_MS,
  );

  const previousPeriodStart = new Date(
    currentPeriodStart.getTime() - REPORTING_PERIOD_DAYS * DAY_IN_MS,
  );

  const [
    pageViews,
    previousPageViews,
    sessions,
    previousSessions,
    uniqueVisitors,
    previousUniqueVisitors,
    sessionAverages,
    previousSessionAverages,
    dailyResults,
    topPages,
    audience,
    acquisition,
    devices,
    browsers,
    operatingSystems,
    viewportClasses,
    countries,
    regions,
    cities,
    resumeDownloads,
    socialClicks,
    contactSubmissions,
    ctaClicks,
    externalLinkClicks,
    projectShares,
    galleryInteractions,
    scrollDepth,
    topProjects,
    webVitals,
    landingAndExitPages,
  ] = await Promise.all([
    getPageViewCount(currentPeriodStart, endDate),
    getPageViewCount(previousPeriodStart, currentPeriodStart),

    getSessionCount(currentPeriodStart, endDate),
    getSessionCount(previousPeriodStart, currentPeriodStart),

    getUniqueVisitorCount(currentPeriodStart, endDate),
    getUniqueVisitorCount(previousPeriodStart, currentPeriodStart),

    getSessionAverages(currentPeriodStart, endDate),
    getSessionAverages(previousPeriodStart, currentPeriodStart),

    getDailyPageViews(currentPeriodStart, endDate),
    getTopPages(currentPeriodStart, endDate),

    getAudienceSummary(endDate, currentPeriodStart, endDate),
    getAcquisitionSummary(currentPeriodStart, endDate),

    getDistribution("device.category", currentPeriodStart, endDate),
    getDistribution("device.browser", currentPeriodStart, endDate),
    getDistribution("device.operatingSystem", currentPeriodStart, endDate),
    getDistribution("device.viewportClass", currentPeriodStart, endDate),

    getDistribution("location.countryCode", currentPeriodStart, endDate),
    getDistribution("location.region", currentPeriodStart, endDate),
    getDistribution("location.city", currentPeriodStart, endDate),

    getEventCount("resume_download", currentPeriodStart, endDate),
    getEventDistribution(
      "social_link_click",
      "platform",
      currentPeriodStart,
      endDate,
    ),
    getEventDistribution(
      "contact_form_submit",
      "outcome",
      currentPeriodStart,
      endDate,
    ),
    getEventDistribution("cta_click", "ctaId", currentPeriodStart, endDate),
    getEventDistribution(
      "external_link_click",
      "linkType",
      currentPeriodStart,
      endDate,
    ),

    getEventCount("project_share", currentPeriodStart, endDate),
    getEventCount("project_gallery_interaction", currentPeriodStart, endDate),
    getEventDistribution(
      "scroll_depth",
      "percentage",
      currentPeriodStart,
      endDate,
    ),

    getTopProjects(currentPeriodStart, endDate),
    getWebVitals(currentPeriodStart, endDate),
    getLandingAndExitPages(currentPeriodStart, endDate),
  ]);

  return {
    period: {
      startDate: currentPeriodStart,
      endDate,
    },

    metrics: {
      pageViews: createMetric(pageViews, previousPageViews),
      sessions: createMetric(sessions, previousSessions),
      uniqueVisitors: createMetric(uniqueVisitors, previousUniqueVisitors),

      pagesPerSession: createMetric(
        Number(sessionAverages.averagePagesPerSession.toFixed(2)),
        Number(previousSessionAverages.averagePagesPerSession.toFixed(2)),
      ),

      averageSessionDuration: createMetric(
        Math.round(sessionAverages.averageSessionDuration / 1000),
        Math.round(previousSessionAverages.averageSessionDuration / 1000),
      ),
    },

    audience,
    acquisition,

    technology: {
      devices,
      browsers,
      operatingSystems,
      viewportClasses,
    },

    geography: {
      countries,
      regions,
      cities,
    },

    engagement: {
      resumeDownloads,
      socialClicks,
      contactSubmissions,
      ctaClicks,
      externalLinkClicks,
      projectShares,
      galleryInteractions,
      scrollDepth: scrollDepth.items,
    },

    content: {
      topPages,
      topProjects,
      landingPages: landingAndExitPages.landingPages,
      exitPages: landingAndExitPages.exitPages,
    },

    dailyPageViews: getDailyPageViewSeries(
      dailyResults,
      currentPeriodStart,
      endDate,
    ),

    webVitals,
  };
}
