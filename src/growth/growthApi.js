// Live data loaders for the Growth & Marketing module. These call the backend's
// admin-protected /api/admin/growth endpoints and return the provider envelope
// { available, data, status, lastUpdated }. Wired into LIVE_SOURCES; active only
// when GROWTH_MODE === "production".
//
// Each loader MAPS the backend response shape into the exact shape the page
// component renders. Any mapping error, or a non-available backend envelope,
// yields { available:false } — an honest unavailable state, NEVER demo data and
// NEVER a mismatched shape handed to a page (which previously white-screened).
// A GrowthBoundary around each page is the final backstop.
import { baseUrl } from "../Redux/utils/api.js";

const GROWTH_BASE = `${baseUrl}/admin/growth`;

async function call(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${GROWTH_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 || res.status === 403) throw new Error("Not authorized for Growth reporting");
  return res.json().catch(() => ({}));
}

const UNAVAIL = (status = "unavailable", message) => ({ available: false, data: null, status, lastUpdated: null, message });
const OKENV = (data, json) => ({ available: true, data, status: json?.status || "connected", lastUpdated: json?.lastUpdated ? new Date(json.lastUpdated) : new Date() });

// Wrap a loader: fetch → check envelope → map → never throw a bad shape to a page.
async function section(fetcher, mapper) {
  let json;
  try { json = await fetcher(); }
  catch (e) { return UNAVAIL("temporarily_unavailable", e.message); }
  if (!json || json.available === false) return UNAVAIL(json?.status || "verification_pending", json?.message);
  try { return OKENV(mapper(json.data, json), json); }
  catch (e) { return UNAVAIL("temporarily_unavailable", `Live response shape unexpected: ${e.message}`); }
}

// --- helpers ---
const num = (v) => (typeof v === "number" ? v.toLocaleString() : (v ?? "—"));
const pct = (v) => (typeof v === "number" ? `${(v * 100).toFixed(1)}%` : (v ?? "—"));
const toSeries = (arr, key) => (arr || []).map((d) => ({ date: d.date, current: d[key] }));

// Map backend integration statuses → the page's integrationStatus() vocabulary.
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
const mapIntegrationStatus = (s) => STATUS_MAP[s] || "not_configured";

// --- mappers (backend shape → page shape) ---
function mapTraffic(d, realtime) {
  const k = d.kpis || {};
  const kpis = [
    { key: "active", label: "Active users", value: num(k.activeUsers), def: "Historical active users (selected period)." },
    { key: "new", label: "New users", value: num(k.newUsers) },
    { key: "sessions", label: "Sessions", value: num(k.sessions) },
    { key: "engaged", label: "Engaged sessions", value: num(k.engagedSessions) },
    { key: "views", label: "Page views", value: num(k.screenPageViews) },
    { key: "eng", label: "Engagement rate", value: typeof k.engagementRate === "number" ? pct(k.engagementRate) : "—" },
    { key: "avg", label: "Avg. engagement", value: k.averageSessionDuration != null ? `${Math.round(k.averageSessionDuration)}s` : "—" },
  ];
  return {
    kpis,
    realtime: realtime || { active: "—", window: "Last 30 minutes" },
    trend: (d.trend || []).map((r) => ({ date: r.date, current: r.current })),
    acquisition: d.acquisition || [],
    devices: (d.devices || []).map((x) => ({ ...x, c: x.c || "blue" })),
    geoCountry: d.geoCountry || [],
    geoCity: d.geoCity || [],
    landing: (d.landing || []).map((r) => ({ ...r, conv: r.conv ?? "—" })),
    routeNote: d.routeNote || "Live GA4 data. Page-type classification follows production routes.",
  };
}

function mapSearch(d) {
  const k = d.kpis || {};
  return {
    kpis: [
      { key: "clicks", label: "Clicks", value: num(k.clicks) },
      { key: "impr", label: "Impressions", value: num(k.impressions) },
      { key: "ctr", label: "CTR", value: pct(k.ctr) },
      { key: "pos", label: "Avg. position", value: typeof k.position === "number" ? k.position.toFixed(1) : "—" },
    ],
    clicksSeries: toSeries(d.series, "clicks"),
    imprSeries: toSeries(d.series, "impressions"),
    posSeries: toSeries(d.series, "position"),
    tabs: d.tabs || { queries: [], pages: [], countries: [], devices: [] },
    opportunityRules: d.opportunityRules || {},
    delayNote: d.delayNote || "Search Console data lags ~2–3 days.",
  };
}

function mapConversions(d) {
  const rate = (num_, den_, label, def) => ({ num: num_ || 0, den: den_ || 0, label, def });
  // Backend gives ratios + raw counts; rebuild denominators where available.
  const confirmed = d.confirmedBookings || 0;
  const rates = {};
  if (d.rates && d.rates.session != null) rates.session = { num: confirmed, den: Math.round(confirmed / d.rates.session) || 0, label: "Session conversion", def: "Confirmed bookings ÷ sessions." };
  if (d.rates && d.rates.experienceView != null) rates.experienceView = { num: confirmed, den: Math.round(confirmed / d.rates.experienceView) || 0, label: "Experience-view conversion", def: "Confirmed ÷ experience views." };
  if (d.rates && d.rates.checkout != null) rates.checkout = { num: confirmed, den: Math.round(confirmed / d.rates.checkout) || 0, label: "Checkout completion", def: "Confirmed ÷ checkout starts." };
  const hasFunnel = Array.isArray(d.funnel) && d.funnel.length;
  return {
    // when tracking isn't configured, rates is empty and the page shows that honestly
    rates: Object.keys(rates).length ? rates : { session: rate(confirmed, 0, "Session conversion", "Tracking not configured — denominator unavailable.") },
    kpis: [
      { key: "confirmed", label: "Confirmed bookings", value: num(d.confirmedBookings), note: "Backend-authoritative" },
      { key: "gross", label: "Gross booking value", value: `₹${num(d.grossBookingValueRupees)}`, note: "Gross, pre-commission" },
      { key: "commission", label: "Platform commission", value: `₹${num(d.platformCommissionRupees)}`, note: "Separate from gross" },
      { key: "funnelStatus", label: "Funnel tracking", value: d.funnelStatus === "connected" ? "Live" : "Not configured", note: d.funnelStatus },
    ],
    funnel: hasFunnel ? d.funnel.map((s) => ({ ...s, pct: s.pct ?? 0 })) : [{ stage: "Payment confirmed", n: confirmed, pct: 100, event: "payment_confirmed (backend)" }],
    byExperience: (d.byExperience || []).map((x) => ({ name: x.name, views: x.views ?? "—", bookings: x.bookings, conv: x.conv ?? "—" })),
    byDestination: d.byDestination || [],
    byChannel: d.byChannel || [],
  };
}

function mapIndexing(sitemaps) {
  const list = Array.isArray(sitemaps) ? sitemaps : [];
  return {
    inventory: {},
    kpis: [
      { key: "sm", label: "Sitemaps", value: String(list.length) },
      { key: "disc", label: "Discovered URLs", value: num(list.reduce((s, x) => s + (x.submitted || x.discovered || 0), 0)) },
      { key: "err", label: "Errors", value: num(list.reduce((s, x) => s + (x.errors || 0), 0)) },
      { key: "warn", label: "Warnings", value: num(list.reduce((s, x) => s + (x.warnings || 0), 0)) },
    ],
    rows: [], // per-URL inventory comes from on-demand inspection, not a bulk list
    sitemaps: list.map((x) => ({ path: x.path, submitted: x.submitted ?? "—", lastRead: x.lastRead ?? "—", discovered: x.submitted ?? x.discovered ?? 0, errors: x.errors ?? 0, status: x.isPending ? "Pending" : "Success" })),
    history: [],
  };
}

function mapPerformance(d) {
  const chip = (ok) => (ok ? "ok" : "warn");
  return {
    urls: [d.testedUrl].filter(Boolean),
    lastAudit: { url: d.testedUrl || "—", strategy: d.strategy || "mobile", at: d.at || "—" },
    scores: (d.scores || []).map((s) => ({ ...s, chip: s.v >= 90 ? "ok" : s.v >= 50 ? "warn" : "err" })),
    labMetrics: (d.labMetrics || []).map((m) => ({ ...m, chip: "mut" })),
    fieldAvailable: !!d.fieldAvailable,
    field: (d.field || []).map((m) => ({ ...m, chip: "mut" })),
    diagnostics: (d.diagnostics || []).map((g) => ({ title: g.title, sub: g.sub || "", chip: "warn", detail: g.detail || "" })),
    comparison: d.testedUrl ? [{ url: d.testedUrl, perf: (d.scores || []).find((s) => s.l === "Performance")?.v ?? "—", lcp: (d.labMetrics || []).find((m) => /Largest/.test(m.l))?.v ?? "—", strategy: d.strategy }] : [],
  };
}

function mapSeoAudit(d) {
  return {
    lastRun: d.lastRun || "—",
    summary: d.summary || { high: 0, med: 0, low: 0 },
    rows: (d.rows || []).map((r, i) => ({ id: r.id || `r${i}`, issue: r.issue || r.type, sev: r.sev, type: r.type || "Other", url: r.url, status: r.status || "Open", checked: r.checked || "—", evidence: r.evidence || "—", fix: r.fix || "—" })),
    history: [],
    demoNote: "",
  };
}

function mapCampaigns(json) {
  const rows = (json.data || []).map((c) => ({
    id: c._id || c.id, name: c.name, status: c.status, source: c.utmSource, medium: c.utmMedium,
    clicks: c.clicks ?? 0, sessions: c.sessions ?? 0, bookings: c.bookings ?? 0, spend: c.spend ?? 0, cat: c.category || "",
  }));
  return { persisted: true, rows, destinations: [] };
}

function mapOverview(d) {
  const t = d.traffic || {}, s = d.search || {}, c = d.conversions || {};
  const tk = t.kpis || {}, sk = s.kpis || {};
  const kpis = [
    { key: "users", label: "Active users", value: num(tk.activeUsers) },
    { key: "sessions", label: "Sessions", value: num(tk.sessions) },
    { key: "clicks", label: "Organic clicks", value: num(sk.clicks) },
    { key: "impr", label: "Search impressions", value: num(sk.impressions) },
    { key: "ctr", label: "Avg. search CTR", value: pct(sk.ctr) },
    { key: "pos", label: "Avg. search position", value: typeof sk.position === "number" ? sk.position.toFixed(1) : "—" },
    { key: "bookings", label: "Confirmed bookings", value: num(c.confirmedBookings), note: "Backend-authoritative" },
    { key: "conv", label: "Session conversion", value: c.rates && c.rates.session != null ? pct(c.rates.session) : "—", note: "Bookings ÷ sessions" },
  ];
  return {
    kpis,
    trend: (t.trend || []).map((r) => ({ date: r.date, current: r.current })),
    channels: (t.acquisition || []).map((a) => ({ l: a.channel, v: a.users })),
    topExperiences: (c.byExperience || []).map((x) => ({ name: x.name, slug: "", views: x.views ?? "—", bookings: x.bookings, conv: x.conv ?? "—" })),
    topDestinations: (c.byDestination || []).map((x) => ({ name: x.name, views: x.bookings })),
    topHosts: [],   // not provided by backend overview; shown empty rather than fabricated
    topContent: [],
    issues: [],     // SEO issues live on the SEO Audit tab
  };
}

export const liveLoaders = {
  overview: () => section(() => call("/overview"), mapOverview),
  traffic: async ({ range } = {}) => {
    let rt = null;
    try { const r = await call("/traffic/realtime"); if (r && r.available !== false) rt = r.data; } catch { /* realtime optional */ }
    return section(() => call(`/traffic?range=${range || "28d"}`), (d) => mapTraffic(d, rt));
  },
  search: ({ range } = {}) => section(() => call(`/search?range=${range || "28d"}`), mapSearch),
  indexing: () => section(() => call("/indexing/sitemaps"), mapIndexing),
  performance: ({ url, strategy } = {}) => section(() => call("/performance/audit", { method: "POST", body: { url, strategy } }), mapPerformance),
  conversions: ({ range } = {}) => section(() => call(`/conversions?range=${range || "28d"}`), mapConversions),
  campaigns: () => section(() => call("/campaigns"), (data, json) => mapCampaigns(json)),
  "seo-audit": () => section(() => call("/seo-audit/issues"), mapSeoAudit),
  integrations: async () => {
    let json;
    try { json = await call("/integrations"); } catch (e) { return UNAVAIL("temporarily_unavailable", e.message); }
    const list = (json?.data || []).map((it) => ({ name: it.name, purpose: it.purpose, status: mapIntegrationStatus(it.status), sync: it.lastSync ? `Last sync ${new Date(it.lastSync).toLocaleString()}` : (it.detail || "Verification pending") }));
    return { available: true, data: list, status: "connected", lastUpdated: new Date() };
  },
};

// Stateless UTM preview + campaign CRUD + actions for live mode.
export const campaignApi = {
  buildUrl: (payload) => call("/campaigns/build-url", { method: "POST", body: payload }),
  list: (q = "") => call(`/campaigns${q}`),
  create: (payload) => call("/campaigns", { method: "POST", body: payload }),
  update: (id, payload) => call(`/campaigns/${id}`, { method: "PATCH", body: payload }),
  inspect: (url) => call("/indexing/inspect", { method: "POST", body: { url } }),
  runAudit: (urls) => call("/seo-audit/run", { method: "POST", body: { urls } }),
  testIntegration: (provider) => call(`/integrations/${provider}/test`, { method: "POST" }),
};
