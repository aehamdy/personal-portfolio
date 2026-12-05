export interface AnalyticsMetric {
  value: number;
  previousValue: number;
  changePercentage: number | null;
}

export interface DailyPageViews {
  date: string;
  pageViews: number;
}

export interface TopPage {
  page: string;
  pageViews: number;
}

export interface DistributionItem {
  label: string;
  count: number;
  percentage: number;
}

export interface EventSummary {
  total: number;
  items: DistributionItem[];
}

export interface TopProject {
  slug: string;
  views: number;
  galleryInteractions: number;
  shares: number;
}

export interface WebVitalSummary {
  metric: string;
  average: number;
  good: number;
  needsImprovement: number;
  poor: number;
  samples: number;
}

export interface AudienceSummary {
  basicSessions: number;
  fullSessions: number;
  legacySessions: number;
  uniqueFullVisitors: number;
  sessionsToday: number;
  sessionsThisWeek: number;
  sessionsThisMonth: number;
  fullVisitorsToday: number;
  fullVisitorsThisWeek: number;
  fullVisitorsThisMonth: number;
}

export interface AcquisitionSummary {
  sources: DistributionItem[];
  mediums: DistributionItem[];
  campaigns: DistributionItem[];
}

export interface TechnologySummary {
  devices: DistributionItem[];
  browsers: DistributionItem[];
  operatingSystems: DistributionItem[];
  viewportClasses: DistributionItem[];
}

export interface GeographySummary {
  countries: DistributionItem[];
  regions: DistributionItem[];
  cities: DistributionItem[];
}

export interface EngagementSummary {
  resumeDownloads: number;
  socialClicks: EventSummary;
  contactSubmissions: EventSummary;
  ctaClicks: EventSummary;
  externalLinkClicks: EventSummary;
  projectShares: number;
  galleryInteractions: number;
  scrollDepth: DistributionItem[];
}

export interface ContentSummary {
  topPages: TopPage[];
  topProjects: TopProject[];
  landingPages: DistributionItem[];
  exitPages: DistributionItem[];
}

export interface AnalyticsDashboardOverview {
  period: {
    startDate: Date;
    endDate: Date;
  };

  metrics: {
    pageViews: AnalyticsMetric;
    sessions: AnalyticsMetric;
    uniqueVisitors: AnalyticsMetric;
    pagesPerSession: AnalyticsMetric;
    averageSessionDuration: AnalyticsMetric;
  };

  audience: AudienceSummary;
  acquisition: AcquisitionSummary;
  technology: TechnologySummary;
  geography: GeographySummary;
  engagement: EngagementSummary;
  content: ContentSummary;

  dailyPageViews: DailyPageViews[];
  webVitals: WebVitalSummary[];
}
