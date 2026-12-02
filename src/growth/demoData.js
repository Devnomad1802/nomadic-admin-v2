// Centralized DEMO fixtures for the Growth & Marketing module.
// Every value is illustrative sample data — NO real customer PII, NO real
// business metrics. The provider labels any page fed from here as "Demo data".
// Numbers live here only, never hardcoded inside components.
//
// Phase 2 corrections applied:
//  - booking conversion math reconciled (142 / 24,880 sessions = 0.57%)
//  - dated time series with current + previous period for comparison & legends
//  - Top Experiences / Hosts / Destinations / Content separated
//  - geography, device, search tabs, sitemap, indexing detail, SEO evidence added
//  - campaign rows carry status/spend/utm fields

// Reporting period metadata shown on charts/axes.
export const PERIOD = {
  "today": { label: "Today", days: 1 },
  "7d": { label: "Last 7 days", days: 7 },
  "28d": { label: "Last 28 days", days: 28 },
  "90d": { label: "Last 90 days", days: 90 },
};

// Build a dated series: current vs previous period. Deterministic (seeded).
function series(days, base, growth) {
  const out = [];
  const now = new Date("2026-11-30T00:00:00");
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const t = (days - i) / days;
    const wobble = Math.sin(i * 1.3) * base * 0.08;
    const cur = Math.round(base * (0.8 + t * growth) + wobble);
    const prev = Math.round(base * (0.72 + t * growth * 0.9) + wobble * 0.8);
    out.push({ date: d.toISOString().slice(0, 10), current: Math.max(0, cur), previous: Math.max(0, prev) });
  }
  return out;
}

// ---- Overview ---------------------------------------------------------------
export const overview = {
  // Metric definitions are surfaced in the UI (tooltips) — no bare numbers.
  conversion: {
    bookings: 142,            // backend-authoritative confirmed, excl. test/unpaid
    sessions: 24880,          // GA4 sessions, same period
    experienceViews: 12400,   // GA4 experience_view events
  },
  kpis: [
    { key: "users", label: "Active users", value: "18,420", delta: "+12.4%", dir: "up", prev: "16,380", def: "GA4 active users in the selected period." },
    { key: "sessions", label: "Sessions", value: "24,880", delta: "+8.1%", dir: "up", prev: "23,010", def: "GA4 sessions in the selected period." },
    { key: "clicks", label: "Organic clicks", value: "9,340", delta: "-3.2%", dir: "down", prev: "9,650", def: "Search Console clicks (subject to 2–3 day delay)." },
    { key: "impr", label: "Search impressions", value: "412,900", delta: "+15.0%", dir: "up", prev: "359,040", def: "Search Console impressions." },
    { key: "ctr", label: "Avg. search CTR", value: "2.26%", delta: "+0.2 pts", dir: "up", prev: "2.06%", def: "Clicks ÷ impressions." },
    { key: "pos", label: "Avg. search position", value: "14.8", delta: "1.3 better", dir: "up", prev: "16.1", def: "Search Console average position — not a realtime ranking." },
    { key: "bookings", label: "Confirmed bookings", value: "142", note: "Backend-authoritative", def: "Confirmed paid bookings from the booking DB; excludes test/unpaid." },
    { key: "conv", label: "Session conversion", value: "0.57%", note: "142 ÷ 24,880 sessions", def: "Confirmed bookings ÷ sessions. Experience-view conversion is reported separately on Conversions." },
  ],
  trend: series(28, 900, 0.5),          // sessions/day, k implied on axis handled in UI
  organicTrend: series(28, 330, 0.4),   // organic clicks/day
  channels: [
    { l: "Organic", v: 9340 }, { l: "Direct", v: 6100 }, { l: "Referral", v: 3200 },
    { l: "Social", v: 2600 }, { l: "Email", v: 1400 }, { l: "Paid", v: 240 },
  ],
  topExperiences: [
    { name: "Banaras Unscripted", slug: "/experiences/banaras-unscripted", views: 4820, bookings: 38, conv: "0.79%" },
    { name: "Kamshet Paragliding", slug: "/experiences/kamshet-paragliding", views: 3110, bookings: 21, conv: "0.68%" },
    { name: "Andaman Paradise", slug: "/experiences/andaman-paradise", views: 2980, bookings: 17, conv: "0.57%" },
  ],
  topHosts: [
    { name: "Saloni Soni", slug: "/hosts/saloni-soni", views: 1240, experiences: 4 },
    { name: "Arjun Mehta", slug: "/hosts/arjun-mehta", views: 910, experiences: 3 },
  ],
  topDestinations: [
    { name: "Ladakh", slug: "/destinations/ladakh", views: 2210 },
    { name: "Andaman", slug: "/destinations/andaman", views: 1870 },
    { name: "Varanasi", slug: "/destinations/varanasi", views: 1540 },
  ],
  topContent: [
    { name: "Explore Ladakh (blog)", slug: "/blog/explore-ladakh", views: 760 },
    { name: "Solo travel guide (blog)", slug: "/blog/solo-travel-india", views: 540 },
  ],
  issues: [
    { id: "meta-desc", sev: "high", title: "Missing meta descriptions", where: "12 experience pages", link: "seo-audit" },
    { id: "lcp", sev: "high", title: "LCP slow on mobile", where: "/experiences", link: "performance" },
    { id: "thin", sev: "med", title: "Thin content", where: "4 host profiles", link: "seo-audit" },
    { id: "broken", sev: "med", title: "Broken internal link", where: "/blog/old-andaman", link: "seo-audit" },
  ],
};

// ---- Traffic (GA4) ----------------------------------------------------------
export const traffic = {
  // historical KPIs follow the selected period; realtime is its own window.
  kpis: [
    { key: "active", label: "Active users", value: "18,420", delta: "+12.4%", dir: "up", def: "Historical active users in the selected period (not realtime)." },
    { key: "new", label: "New users", value: "11,980", delta: "+14%", dir: "up", def: "First-time users in the period." },
    { key: "returning", label: "Returning users", value: "6,440", delta: "+9%", dir: "up", def: "Users with a prior session." },
    { key: "sessions", label: "Sessions", value: "24,880", delta: "+8.1%", dir: "up", def: "GA4 sessions." },
    { key: "engaged", label: "Engaged sessions", value: "14,530", delta: "+6%", dir: "up", def: "Sessions >10s, or with a conversion or 2+ pageviews." },
    { key: "views", label: "Page views", value: "72,310", delta: "+7%", dir: "up", def: "Total screen/page views." },
    { key: "eng", label: "Engagement rate", value: "58.4%", delta: "+1.1 pts", dir: "up", def: "Engaged sessions ÷ sessions." },
    { key: "avg", label: "Avg. engagement time", value: "2m 48s", def: "Average engaged time per session." },
  ],
  realtime: { active: 312, window: "Last 30 minutes" },
  trend: series(28, 900, 0.5),
  acquisition: [
    { channel: "Organic Search", users: 9340, sessions: 11200, eng: "61%" },
    { channel: "Direct", users: 6100, sessions: 7050, eng: "55%" },
    { channel: "Referral", users: 3200, sessions: 3600, eng: "64%" },
    { channel: "Organic Social", users: 2600, sessions: 2900, eng: "49%" },
    { channel: "Email", users: 1400, sessions: 1500, eng: "71%" },
  ],
  devices: [{ l: "Mobile", v: 61, c: "green" }, { l: "Desktop", v: 34, c: "blue" }, { l: "Tablet", v: 5, c: "amber" }],
  geoCountry: [
    { country: "India", users: 14120, sessions: 18900 },
    { country: "United States", users: 1680, sessions: 2010 },
    { country: "United Kingdom", users: 720, sessions: 880 },
    { country: "UAE", users: 540, sessions: 610 },
  ],
  geoCity: [
    { city: "Mumbai", users: 3980 }, { city: "Delhi", users: 3110 },
    { city: "Bengaluru", users: 2640 }, { city: "Pune", users: 1520 },
  ],
  // page-type classification note: verify against real public routes before live.
  landing: [
    { page: "/", type: "Other", sessions: 8200, eng: "62%", conv: "0.9%" },
    { page: "/experiences", type: "Experiences", sessions: 4100, eng: "55%", conv: "1.6%" },
    { page: "/hosts/saloni-soni", type: "Hosts", sessions: 2050, eng: "71%", conv: "0.0%" },
    { page: "/blog/explore-ladakh", type: "Blogs", sessions: 1300, eng: "48%", conv: "0.0%" },
    { page: "/destinations/andaman", type: "Destinations", sessions: 980, eng: "59%", conv: "0.7%" },
  ],
  routeNote: "Page-type classification is heuristic on demo paths. Validate against production routes (public site) before live data.",
};

// ---- Search (Search Console) ------------------------------------------------
export const search = {
  kpis: [
    { key: "clicks", label: "Clicks", value: "9,340", delta: "-3.2%", dir: "down", def: "Search Console clicks (2–3 day delay)." },
    { key: "impr", label: "Impressions", value: "412,900", delta: "+15%", dir: "up", def: "Times a page appeared in results." },
    { key: "ctr", label: "CTR", value: "2.26%", delta: "+0.2 pts", dir: "up", def: "Clicks ÷ impressions." },
    { key: "pos", label: "Avg. position", value: "14.8", delta: "improved", dir: "up", def: "Average position — NOT a guaranteed realtime ranking." },
  ],
  // separate series per metric, different units (clicks vs impressions vs position)
  clicksSeries: series(28, 330, 0.3),
  imprSeries: series(28, 14000, 0.4),
  posSeries: series(28, 15, -0.1),
  tabs: {
    queries: [
      { query: "banaras unscripted", clicks: 820, impr: 9200, ctr: "8.9%", pos: 4.2, opp: "" },
      { query: "kamshet paragliding", clicks: 540, impr: 22000, ctr: "2.4%", pos: 11.0, opp: "high-impr-low-ctr" },
      { query: "andaman trip package", clicks: 310, impr: 41000, ctr: "0.8%", pos: 18.4, opp: "high-impr-low-ctr" },
      { query: "solo travel india", clicks: 120, impr: 38000, ctr: "0.3%", pos: 27.1, opp: "striking-distance" },
    ],
    pages: [
      { page: "/experiences/banaras-unscripted", clicks: 1820, impr: 42000, ctr: "4.3%", pos: 6.1 },
      { page: "/experiences/kamshet-paragliding", clicks: 980, impr: 31000, ctr: "3.2%", pos: 9.4 },
      { page: "/destinations/andaman", clicks: 610, impr: 58000, ctr: "1.1%", pos: 17.2 },
    ],
    countries: [
      { country: "India", clicks: 7600, impr: 318000, ctr: "2.4%", pos: 13.9 },
      { country: "United States", clicks: 740, impr: 41000, ctr: "1.8%", pos: 19.2 },
    ],
    devices: [
      { device: "Mobile", clicks: 6240, impr: 268000, ctr: "2.3%", pos: 15.1 },
      { device: "Desktop", clicks: 2680, impr: 128000, ctr: "2.1%", pos: 13.8 },
      { device: "Tablet", clicks: 420, impr: 16900, ctr: "2.5%", pos: 14.0 },
    ],
  },
  // documented opportunity rules (also in docs/metric-definitions.md)
  opportunityRules: {
    "high-impr-low-ctr": "Impressions ≥ 20,000 and CTR < 1.5%",
    "striking-distance": "Average position between 4 and 20",
  },
  delayNote: "Search Console data lags 2–3 days and may under-report rare queries (privacy thresholds).",
};

// ---- Indexing ---------------------------------------------------------------
export const indexing = {
  inventory: { known: 214, inspected: 32, indexed: 24, notIndexed: 5, excluded: 2, unknown: 1 },
  kpis: [
    { key: "known", label: "Known URLs", value: "214", def: "URLs discovered from sitemap + internal links (demo inventory)." },
    { key: "inspected", label: "Inspected", value: "32", def: "URLs individually inspected via URL Inspection API." },
    { key: "indexed", label: "Indexed (of inspected)", value: "24", def: "Inspected URLs with an INDEXED verdict — NOT a site-wide total." },
    { key: "unknown", label: "Unknown / uninspected", value: "182", note: "Unknown ≠ not indexed", def: "Known URLs not yet inspected. Status is unknown, not 'not indexed'." },
  ],
  rows: [
    { url: "/experiences/banaras-unscripted", state: "indexed", verdict: "Submitted and indexed", canonical: "Self", crawl: "2026-11-28", inspected: "2026-11-29", coverage: "Submitted and indexed", robots: "Allowed", fetch: "Success" },
    { url: "/hosts/saloni-soni", state: "indexed", verdict: "Submitted and indexed", canonical: "Self", crawl: "2026-11-29", inspected: "2026-11-29", coverage: "Submitted and indexed", robots: "Allowed", fetch: "Success" },
    { url: "/experiences/andaman-paradise", state: "notIndexed", verdict: "Crawled, not indexed", canonical: "Self", crawl: "2026-11-25", inspected: "2026-11-29", coverage: "Crawled - currently not indexed", robots: "Allowed", fetch: "Success" },
    { url: "/blog/old-andaman", state: "excluded", verdict: "Page with redirect (intentional)", canonical: "/blog/explore-andaman", crawl: "2026-11-19", inspected: "2026-11-29", coverage: "Page with redirect", robots: "Allowed", fetch: "Redirect" },
    { url: "/preview/xyz", state: "unknown", verdict: "Not inspected", canonical: "—", crawl: "—", inspected: "—", coverage: "Unknown", robots: "—", fetch: "—" },
  ],
  sitemaps: [
    { path: "/sitemap.xml", submitted: "2026-11-01", lastRead: "2026-11-29", discovered: 214, errors: 0, status: "Success" },
    { path: "/sitemap-blog.xml", submitted: "2026-11-01", lastRead: "2026-11-27", discovered: 38, errors: 1, status: "Has warnings" },
  ],
  history: [
    { url: "/experiences/andaman-paradise", when: "2026-11-29", verdict: "Crawled, not indexed" },
    { url: "/experiences/banaras-unscripted", when: "2026-11-29", verdict: "Submitted and indexed" },
  ],
};

// ---- Performance (PageSpeed / lab) + CrUX (field) ---------------------------
export const performance = {
  urls: ["/", "/experiences", "/experiences/banaras-unscripted", "/hosts/saloni-soni"],
  lastAudit: { url: "/experiences", strategy: "mobile", at: "2026-11-29 14:08" },
  scores: [
    { l: "Performance", v: 68, chip: "warn" }, { l: "Accessibility", v: 94, chip: "ok" },
    { l: "Best practices", v: 92, chip: "ok" }, { l: "SEO", v: 98, chip: "ok" },
  ],
  labMetrics: [
    { l: "First Contentful Paint", v: "1.8s", chip: "ok" },
    { l: "Speed Index", v: "3.2s", chip: "warn" },
    { l: "Total Blocking Time", v: "210ms", chip: "warn" },
    { l: "Largest Contentful Paint", v: "2.9s", chip: "warn" },
    { l: "Cumulative Layout Shift", v: "0.04", chip: "ok" },
  ],
  // CrUX field data — separate from lab; may be insufficient (never shown as 0)
  field: [
    { l: "LCP (field)", v: "3.1s", chip: "warn" }, { l: "INP (field)", v: "180ms", chip: "ok" },
    { l: "CLS (field)", v: "0.05", chip: "ok" }, { l: "TTFB (field)", v: "Insufficient field data", chip: "mut" },
  ],
  fieldAvailable: true, // when false, UI shows "CrUX not configured", never zeros
  diagnostics: [
    { title: "Reduce unused JavaScript", sub: "Est. −0.6s LCP", chip: "warn", detail: "320 KB unused across 4 bundles. Code-split the experiences route." },
    { title: "Serve images in next-gen formats", sub: "18 images", chip: "warn", detail: "Convert hero/listing images to WebP/AVIF. Est. −0.4s LCP." },
    { title: "Properly size images", sub: "Hero on mobile", chip: "err", detail: "Hero served at 2400px on a 390px viewport. Add responsive srcset." },
  ],
  comparison: [
    { url: "/", perf: 82, lcp: "2.1s", strategy: "mobile" },
    { url: "/experiences", perf: 68, lcp: "2.9s", strategy: "mobile" },
    { url: "/experiences/banaras-unscripted", perf: 71, lcp: "2.7s", strategy: "mobile" },
  ],
};

// ---- Conversions ------------------------------------------------------------
export const conversions = {
  rates: {
    session: { num: 142, den: 24880, label: "Session conversion", def: "Confirmed bookings ÷ sessions." },
    experienceView: { num: 142, den: 12400, label: "Experience-view conversion", def: "Confirmed bookings ÷ experience_view events." },
    checkout: { num: 142, den: 880, label: "Checkout completion", def: "Confirmed payments ÷ checkout_start events." },
  },
  kpis: [
    { key: "confirmed", label: "Confirmed bookings", value: "142", note: "Backend-authoritative", def: "Paid confirmed bookings; excludes test/unpaid/refunded-void." },
    { key: "gross", label: "Gross booking value", value: "₹18.4L", note: "Gross, pre-commission", def: "Sum of confirmed booking amounts (GST/refund rules unchanged)." },
    { key: "commission", label: "Platform commission", value: "₹2.9L", note: "Separate from gross", def: "NT commission revenue — reported separately from gross booking value." },
    { key: "abandon", label: "Checkout abandonment", value: "83.9%", note: "1 − checkout completion", def: "(checkout_start − confirmed) ÷ checkout_start." },
  ],
  // single attributable cohort (sessions → … → payment) — not mixed aggregates
  funnel: [
    { stage: "Experience viewed", n: 12400, pct: 100, event: "experience_view" },
    { stage: "Batch selected", n: 6200, pct: 50.0, event: "batch_select" },
    { stage: "Booking started", n: 2480, pct: 20.0, event: "booking_start" },
    { stage: "Checkout started", n: 880, pct: 7.1, event: "checkout_start" },
    { stage: "Payment confirmed", n: 142, pct: 1.1, event: "payment_confirmed (backend)" },
  ],
  byExperience: [
    { name: "Banaras Unscripted", views: 4820, bookings: 38, conv: "0.79%" },
    { name: "Kamshet Paragliding", views: 3110, bookings: 21, conv: "0.68%" },
  ],
  byDestination: [
    { name: "Varanasi", bookings: 41 }, { name: "Kamshet", bookings: 29 }, { name: "Andaman", bookings: 23 },
  ],
  byChannel: [
    { channel: "Organic Search", bookings: 61, conv: "0.54%" },
    { channel: "Direct", bookings: 38, conv: "0.54%" },
    { channel: "Organic Social", bookings: 24, conv: "0.83%" },
    { channel: "Email", bookings: 19, conv: "1.27%" },
  ],
};

// ---- Campaigns --------------------------------------------------------------
// NOTE: demo-only. Not persisted. A real campaign model/API is specified in
// docs/backend-integration.md; this phase does not create one.
export const campaigns = {
  persisted: false,
  rows: [
    { id: "c1", name: "banaras_dec", status: "active", source: "instagram", medium: "social", clicks: 1240, sessions: 980, bookings: 18, spend: 15000, cat: "Instagram" },
    { id: "c2", name: "ladakh_launch", status: "active", source: "newsletter", medium: "email", clicks: 620, sessions: 560, bookings: 9, spend: 0, cat: "Email" },
    { id: "c3", name: "andaman_promo", status: "archived", source: "google", medium: "cpc", clicks: 410, sessions: 380, bookings: 6, spend: 22000, cat: "Paid" },
  ],
  // safe selectors — in live mode sourced from existing published content APIs
  destinations: ["/experiences/banaras-unscripted", "/experiences/kamshet-paragliding", "/hosts/saloni-soni", "/destinations/andaman", "/blog/explore-ladakh"],
};

// ---- SEO Audit --------------------------------------------------------------
export const seoAudit = {
  lastRun: "2026-11-29 02:00 (demo)",
  summary: { high: 3, med: 6, low: 2 },
  rows: [
    { id: "s1", issue: "Missing meta description", sev: "high", type: "Experiences", url: "/experiences/andaman-paradise", status: "Open", checked: "2026-11-29", evidence: "<meta name=\"description\"> absent in <head>.", fix: "Add a 140–160 char description via Web SEO editor." },
    { id: "s2", issue: "Duplicate title tag", sev: "high", type: "Hosts", url: "2 host pages", status: "Open", checked: "2026-11-29", evidence: "Identical <title> on /hosts/a and /hosts/b.", fix: "Make each title unique and page-specific." },
    { id: "s3", issue: "Image missing alt text", sev: "med", type: "Blogs", url: "/blog/explore-ladakh", status: "Open", checked: "2026-11-29", evidence: "6 <img> without alt attribute.", fix: "Add descriptive alt text to content images." },
    { id: "s4", issue: "Canonical points to query URL", sev: "med", type: "Experiences", url: "/experiences?sort=", status: "In review", checked: "2026-11-28", evidence: "rel=canonical includes ?sort= param.", fix: "Canonicalize to the clean path." },
    { id: "s5", issue: "Legacy 404", sev: "high", type: "Other", url: "/all-packages", status: "Open", checked: "2026-11-29", evidence: "HTTP 404 with inbound internal links.", fix: "301 redirect to /experiences." },
    { id: "s6", issue: "H1 missing", sev: "low", type: "Other", url: "/careers", status: "Resolved", checked: "2026-11-20", evidence: "No <h1> previously; now present.", fix: "Resolved — verified 2026-11-20." },
  ],
  history: [
    { when: "2026-11-29", high: 3, med: 6, low: 2 },
    { when: "2026-11-22", high: 4, med: 5, low: 3 },
  ],
  demoNote: "These are historical demo findings, not verified current issues. Re-run the audit (future backend) for live status.",
};

// ---- Integrations -----------------------------------------------------------
// Phase 2 CRITICAL CORRECTION: no "Connected" without a verified live API
// response. Current real setup = credentials created, server wiring pending.
export const integrations = [
  { name: "Google Analytics 4", purpose: "GA4 property 564813108 · traffic & engagement", status: "configured_pending", detail: "GA4 permissions configured. Server-side verification pending.", sync: null },
  { name: "Search Console", purpose: "sc-domain:nomadictownies.com · search & indexing", status: "configured_pending", detail: "Permissions configured. Server-side verification pending.", sync: null },
  { name: "PageSpeed Insights", purpose: "Lighthouse lab scores", status: "configured_pending", detail: "API key created. Server-side verification pending.", sync: null },
  { name: "CrUX", purpose: "Core Web Vitals field data", status: "not_configured", detail: "Not configured. Optional dedicated CrUX key not set.", sync: null },
  { name: "Booking reporting", purpose: "Confirmed bookings · conversions · financials", status: "backend_pending", detail: "Existing backend booking DB. Reporting endpoint verification pending.", sync: null },
];
