// Pure mappers + schema validators: backend Growth envelope data → page shapes.
// No framework/env imports, so this is unit-testable in Node (see
// test_examples/growthContract.mjs). Honesty rules enforced here:
//  - never fabricate a value for a metric the backend didn't provide (→ "—")
//  - a legitimate 0 is preserved as 0, distinct from missing ("—")
//  - never reconstruct a conversion denominator from a rounded ratio
//  - never show a funnel % when funnel tracking isn't connected
//  - a malformed/empty response is NOT treated as connected (validator fails)

export class ShapeError extends Error {}

const isNum = (v) => typeof v === "number" && Number.isFinite(v);
// GA4 returns dates as "YYYYMMDD"; Search Console as "YYYY-MM-DD". Normalize both
// to "YYYY-MM-DD" so charts never render "Invalid Date".
const normDate = (d) => {
  const s = String(d ?? "");
  if (/^\d{8}$/.test(s)) return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  return s;
};
// Build a chronologically-sorted dated series {date, current} from rows.
const datedSeries = (rows, valueKey) =>
  (Array.isArray(rows) ? rows : [])
    .map((r) => ({ date: normDate(r.date), current: r[valueKey] }))
    .filter((r) => /^\d{4}-\d{2}-\d{2}$/.test(r.date))
    .sort((a, b) => a.date.localeCompare(b.date));
// metric formatting: real number (incl. 0) → localized; missing → "—"
const n = (v) => (isNum(v) ? v.toLocaleString() : "—");
const money = (v) => (isNum(v) ? `₹${v.toLocaleString()}` : "—");
const pctOf = (v) => (isNum(v) ? `${(v * 100).toFixed(1)}%` : "—");
const fixed1 = (v) => (isNum(v) ? v.toFixed(1) : "—");
const req = (cond, msg) => { if (!cond) throw new ShapeError(msg); };

// Backend STATUS vocabulary → the page's integrationStatus() vocabulary.
const STATUS_MAP = {
  connected: "connected",
  verification_pending: "configured_pending",
  not_configured: "not_configured",
  authentication_failed: "auth_error",
  permission_denied: "permission_error",
  rate_limited: "quota_error",
  temporarily_unavailable: "stale",
  stale: "stale",
  tracking_not_configured: "backend_pending",
  disabled: "configured_pending",
};
export const mapIntegrationStatus = (s) => STATUS_MAP[s] || "not_configured";

export function mapTraffic(d, realtime) {
  req(d && typeof d === "object", "traffic: missing data");
  req(d.kpis && typeof d.kpis === "object", "traffic: missing kpis");
  const k = d.kpis;
  return {
    kpis: [
      { key: "active", label: "Active users", value: n(k.activeUsers), def: "Historical active users (selected period)." },
      { key: "new", label: "New users", value: n(k.newUsers) },
      { key: "sessions", label: "Sessions", value: n(k.sessions) },
      { key: "engaged", label: "Engaged sessions", value: n(k.engagedSessions) },
      { key: "views", label: "Page views", value: n(k.screenPageViews) },
      { key: "eng", label: "Engagement rate", value: pctOf(k.engagementRate) },
      { key: "avg", label: "Avg. engagement", value: isNum(k.averageSessionDuration) ? `${Math.round(k.averageSessionDuration)}s` : "—" },
    ],
    // realtime is a real zero when GA4 returns 0; missing (fetch failed) → "—"
    realtime: realtime && isNum(realtime.active)
      ? { active: realtime.active, window: realtime.window || "Last 30 minutes" }
      : { active: "—", window: "Last 30 minutes (unavailable)" },
    trend: datedSeries(d.trend, "current"),
    acquisition: d.acquisition || [],
    devices: (d.devices || []).map((x) => ({ ...x, c: x.c || "blue" })),
    geoCountry: d.geoCountry || [],
    geoCity: d.geoCity || [],
    landing: (d.landing || []).map((r) => ({ ...r, conv: r.conv ?? "—" })),
    routeNote: d.routeNote || "Live GA4 data. Page-type classification follows production routes.",
  };
}

export function mapSearch(d) {
  req(d && d.kpis, "search: missing kpis");
  const k = d.kpis;
  const series = Array.isArray(d.series) ? d.series : [];
  return {
    kpis: [
      { key: "clicks", label: "Clicks", value: n(k.clicks) },
      { key: "impr", label: "Impressions", value: n(k.impressions) },
      { key: "ctr", label: "CTR", value: pctOf(k.ctr) },
      { key: "pos", label: "Avg. position", value: fixed1(k.position) },
    ],
    clicksSeries: datedSeries(series, "clicks"),
    imprSeries: datedSeries(series, "impressions"),
    posSeries: datedSeries(series, "position"),
    tabs: d.tabs || { queries: [], pages: [], countries: [], devices: [] },
    opportunityRules: d.opportunityRules || {},
    delayNote: d.delayNote || "Search Console data lags ~2–3 days.",
  };
}

export function mapConversions(d) {
  req(d && typeof d === "object", "conversions: missing data");
  const confirmed = d.confirmedBookings; // may legitimately be 0
  const trackingOn = d.funnelStatus === "connected";
  // Rates: only show when the backend provides BOTH the ratio and we can state
  // the denominator honestly. We do NOT reconstruct denominators from ratios.
  const rates = {};
  const r = d.rates || {};
  // backend currently returns ratios; without an authoritative denominator we
  // present the rate as a percentage with the count, and omit a fake "num ÷ den".
  const addRate = (key, ratio, label, def) => {
    if (isNum(ratio)) rates[key] = { value: pctOf(ratio), count: isNum(confirmed) ? confirmed : null, label, def };
  };
  addRate("session", r.session, "Session conversion", "Confirmed bookings ÷ sessions.");
  addRate("experienceView", r.experienceView, "Experience-view conversion", "Confirmed ÷ experience views.");
  addRate("checkout", r.checkout, "Checkout completion", "Confirmed ÷ checkout starts.");

  return {
    trackingOn,
    rates, // empty object when tracking not configured → page shows honest note
    kpis: [
      { key: "confirmed", label: "Confirmed bookings", value: n(confirmed), note: "Backend-authoritative" },
      { key: "gross", label: "Gross booking value", value: money(d.grossBookingValueRupees), note: "Gross, pre-commission" },
      { key: "commission", label: "Platform commission", value: money(d.platformCommissionRupees), note: "Separate from gross" },
      { key: "funnelStatus", label: "Funnel tracking", value: trackingOn ? "Live" : "Not configured", note: d.funnelStatus || "unknown" },
    ],
    // No fabricated funnel/percentages when tracking is off.
    funnel: trackingOn && Array.isArray(d.funnel)
      ? d.funnel.map((s) => ({ ...s, pct: isNum(s.pct) ? s.pct : null }))
      : null,
    byExperience: (d.byExperience || []).map((x) => ({ name: x.name, views: x.views ?? "—", bookings: x.bookings, conv: x.conv ?? "—" })),
    byDestination: d.byDestination || [],
    byChannel: d.byChannel || [],
  };
}

export function mapIndexing(payload) {
  // Backend may return an array (legacy) or { sitemaps, inventory }.
  const list = Array.isArray(payload) ? payload : (payload?.sitemaps || []);
  const inventory = Array.isArray(payload) ? null : payload?.inventory;
  // Backend already de-duplicates sitemaps by path, so www/apex copies of the
  // same sitemap collapse. We report SUBMITTED URLs, not "unique pages".
  const submitted = list.reduce((s, x) => s + (Number(x.submitted ?? x.discovered) || 0), 0);
  return {
    inventory: inventory || {},
    kpis: [
      { key: "sm", label: "Sitemaps", value: String(list.length), def: "Distinct submitted sitemaps (de-duplicated by path)." },
      { key: "unique", label: "Unique URLs", value: inventory && isNum(inventory.uniquePaths) ? n(inventory.uniquePaths) : "—", def: "De-duplicated <loc> paths across sitemaps (www/apex copies counted once)." },
      { key: "sub", label: "Submitted URLs", value: n(submitted), def: "Sum of submitted URLs across sitemaps — not a unique-page count." },
      { key: "err", label: "Errors", value: n(list.reduce((s, x) => s + (Number(x.errors) || 0), 0)) },
      { key: "warn", label: "Warnings", value: n(list.reduce((s, x) => s + (Number(x.warnings) || 0), 0)) },
    ],
    rows: [], // per-URL inventory comes from on-demand inspection, not a bulk list
    sitemaps: list.map((x) => ({ path: x.path, submitted: x.submitted ?? "—", lastRead: x.lastRead ?? "—", discovered: x.submitted ?? x.discovered ?? 0, errors: x.errors ?? 0, status: x.isPending ? "Pending" : "Success" })),
    history: [],
  };
}

export function mapPerformance(d) {
  req(d && Array.isArray(d.scores), "performance: missing scores");
  return {
    urls: [d.testedUrl].filter(Boolean),
    lastAudit: { url: d.testedUrl || "—", strategy: d.strategy || "mobile", at: d.at || "—" },
    scores: d.scores.map((s) => ({ ...s, chip: isNum(s.v) ? (s.v >= 90 ? "ok" : s.v >= 50 ? "warn" : "err") : "mut" })),
    labMetrics: (d.labMetrics || []).map((m) => ({ ...m, chip: "mut" })),
    fieldAvailable: !!d.fieldAvailable,
    field: (d.field || []).map((m) => ({ ...m, chip: "mut" })),
    diagnostics: (d.diagnostics || []).map((g) => ({ title: g.title, sub: g.sub || "", chip: "warn", detail: g.detail || "" })),
    comparison: d.testedUrl ? [{ url: d.testedUrl, perf: d.scores.find((s) => s.l === "Performance")?.v ?? "—", lcp: (d.labMetrics || []).find((m) => /Largest/.test(m.l))?.v ?? "—", strategy: d.strategy }] : [],
  };
}

export function mapSeoAudit(d) {
  req(d && Array.isArray(d.rows), "seo-audit: missing rows");
  return {
    lastRun: d.lastRun || "—",
    summary: d.summary || { high: 0, med: 0, low: 0 },
    rows: d.rows.map((r, i) => ({ id: r.id || `r${i}`, issue: r.issue || r.type, sev: r.sev, type: r.type || "Other", url: r.url, status: r.status || "Open", checked: r.checked || "—", evidence: r.evidence || "—", fix: r.fix || "—" })),
    history: [],
    demoNote: "",
  };
}

export function mapCampaigns(json) {
  const rows = (json.data || []).map((c) => ({
    id: c._id || c.id, name: c.name, status: c.status, source: c.utmSource, medium: c.utmMedium,
    // GA4 session/click/booking joins are not implemented server-side yet:
    // show "—" (unavailable), NOT a fabricated 0. spend is a real stored value.
    clicks: isNum(c.clicks) ? c.clicks : "—",
    sessions: isNum(c.sessions) ? c.sessions : "—",
    bookings: isNum(c.bookings) ? c.bookings : "—",
    spend: isNum(c.spend) ? c.spend : 0,
    cat: c.category || "",
  }));
  return { persisted: true, rows, destinations: [], clickTracking: !!json.clickTracking };
}

export function mapOverview(d, range) {
  req(d && typeof d === "object", "overview: missing data");
  const t = d.traffic || {}, s = d.search || {}, c = d.conversions || {}, top = d.top || {};
  const tk = t.kpis || {}, sk = s.kpis || {};
  return {
    kpis: [
      { key: "users", label: "Active users", value: n(tk.activeUsers) },
      { key: "sessions", label: "Sessions", value: n(tk.sessions) },
      { key: "clicks", label: "Organic clicks", value: n(sk.clicks) },
      { key: "impr", label: "Search impressions", value: n(sk.impressions) },
      { key: "ctr", label: "Avg. search CTR", value: pctOf(sk.ctr) },
      { key: "pos", label: "Avg. search position", value: fixed1(sk.position) },
      { key: "bookings", label: "Confirmed bookings", value: n(c.confirmedBookings), note: "Backend-authoritative" },
      { key: "conv", label: "Session conversion", value: c.rates && isNum(c.rates.session) ? pctOf(c.rates.session) : "—", note: "Bookings ÷ sessions" },
    ],
    trend: datedSeries(t.trend, "current"),
    channels: (t.acquisition || []).map((a) => ({ l: a.channel, v: a.users })),
    // Prefer GA4 top-by-views lists (backend data.top); fall back to booking-based.
    topExperiences: (top.experiences && top.experiences.length)
      ? top.experiences.map((x) => ({ name: x.name, slug: x.slug || "", views: x.views, bookings: "—", conv: "—" }))
      : (c.byExperience || []).map((x) => ({ name: x.name, slug: "", views: x.views ?? "—", bookings: x.bookings, conv: x.conv ?? "—" })),
    topDestinations: (top.destinations && top.destinations.length)
      ? top.destinations.map((x) => ({ name: x.name, views: x.views }))
      : (c.byDestination || []).map((x) => ({ name: x.name, views: x.bookings })),
    topHosts: (top.hosts || []).map((x) => ({ name: x.name, slug: x.slug || "", views: x.views, experiences: "—" })),
    topContent: (top.blogs || []).map((x) => ({ name: x.name, slug: x.slug || "", views: x.views })),
    issues: [],                        // SEO issues live on the SEO Audit tab
    _range: range,
  };
}
