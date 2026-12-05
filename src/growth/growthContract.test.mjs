// Contract tests for the Growth live-data mappers (pure, offline).
// Representative backend responses mirror the previously verified real data.
// Run: node src/growth/growthContract.test.mjs
import assert from "node:assert";
import * as M from "./growthMap.js";

let pass = 0;
const t = (name, fn) => { try { fn(); console.log("  ok -", name); pass++; } catch (e) { console.error("  FAIL -", name, "\n   ", e.message); process.exit(1); } };

console.log("growthContract");

// --- Traffic (GA4): verified refs active 85 / sessions 183 / views 630 ---
t("traffic maps GA4 kpis; realtime 0 is a real zero; missing realtime → —", () => {
  const d = { kpis: { activeUsers: 85, newUsers: 60, sessions: 183, engagedSessions: 100, screenPageViews: 630, engagementRate: 0.55, averageSessionDuration: 48 }, trend: [{ date: "2026-11-01", current: 20 }], acquisition: [], devices: [], geoCountry: [], geoCity: [], landing: [] };
  const out = M.mapTraffic(d, { active: 0, window: "Last 30 minutes" });
  assert.equal(out.kpis.find((k) => k.key === "sessions").value, "183");
  assert.equal(out.kpis.find((k) => k.key === "views").value, "630");
  assert.equal(out.realtime.active, 0); // genuine zero preserved
  const out2 = M.mapTraffic(d, null);
  assert.equal(out2.realtime.active, "—"); // missing ≠ zero
});

// --- GA4 YYYYMMDD dates normalized to ISO + sorted chronologically ---
t("traffic trend normalizes GA4 YYYYMMDD dates and sorts ascending", () => {
  const d = { kpis: { activeUsers: 1, sessions: 1 }, trend: [{ date: "20261203", current: 3 }, { date: "20261201", current: 1 }, { date: "20261202", current: 2 }], acquisition: [], devices: [], geoCountry: [], geoCity: [], landing: [] };
  const out = M.mapTraffic(d, null);
  assert.deepEqual(out.trend.map((r) => r.date), ["2026-12-01", "2026-12-02", "2026-12-03"]); // valid + sorted
  assert.deepEqual(out.trend.map((r) => r.current), [1, 2, 3]);
});

// --- Search (GSC): verified refs clicks 4 / impr 59 / ctr 6.78% / pos 20.19 ---
t("search maps GSC kpis + splits dated series", () => {
  const d = { kpis: { clicks: 4, impressions: 59, ctr: 0.0678, position: 20.19 }, series: [{ date: "2026-11-02", clicks: 1, impressions: 20, position: 19 }], tabs: { queries: [], pages: [], countries: [], devices: [] } };
  const out = M.mapSearch(d);
  assert.equal(out.kpis.find((k) => k.key === "clicks").value, "4");
  assert.equal(out.kpis.find((k) => k.key === "ctr").value, "6.8%");
  assert.equal(out.kpis.find((k) => k.key === "pos").value, "20.2");
  assert.equal(out.clicksSeries[0].current, 1);
});

// --- Conversions: no denominator reconstruction; no fake funnel; zero preserved ---
t("conversions: rate shows % only (no reconstructed denominator)", () => {
  const d = { confirmedBookings: 0, grossBookingValueRupees: 0, platformCommissionRupees: 0, funnelStatus: "tracking_not_configured", rates: { session: 0.0057 }, funnel: null, byExperience: [], byDestination: [] };
  const out = M.mapConversions(d);
  assert.ok(out.rates.session, "rate present");
  assert.equal(out.rates.session.den, undefined); // never reconstruct a denominator
  assert.equal(out.rates.session.value, "0.6%");
  assert.equal(out.funnel, null); // no fabricated funnel when tracking off
  assert.equal(out.kpis.find((k) => k.key === "confirmed").value, "0"); // real zero preserved
});
t("conversions: funnel preserved when tracking connected", () => {
  const d = { confirmedBookings: 5, funnelStatus: "connected", rates: { session: 0.01 }, funnel: [{ stage: "Experience viewed", n: 100, pct: 100 }, { stage: "Payment confirmed", n: 5, pct: 5 }], byExperience: [], byDestination: [] };
  const out = M.mapConversions(d);
  assert.ok(Array.isArray(out.funnel) && out.funnel.length === 2);
  assert.equal(out.trackingOn, true);
});

// --- Indexing: dedupe handled upstream; submitted counted, not "unique pages" ---
t("indexing sums SUBMITTED urls; unique inventory de-duplicated; handles both shapes", () => {
  // legacy array shape
  const a = M.mapIndexing([{ path: "/sitemap.xml", submitted: 22, errors: 0, warnings: 0, lastRead: "2026-11-29" }]);
  assert.equal(a.kpis.find((k) => k.key === "sub").value, "22");
  assert.equal(a.kpis.find((k) => k.key === "unique").value, "—"); // no inventory → not fabricated
  // new {sitemaps, inventory} shape — two sitemaps of 22 each, 22 unique after dedupe
  const b = M.mapIndexing({ sitemaps: [{ path: "/sitemap.xml", submitted: 22 }, { path: "/sitemap.xml", submitted: 22 }], inventory: { uniquePaths: 22 } });
  assert.equal(b.kpis.find((k) => k.key === "unique").value, "22"); // not 44
});

// --- Performance: score chips; schema required ---
t("performance maps scores with chips; throws on missing scores", () => {
  const d = { testedUrl: "https://www.nomadictownies.com/", strategy: "mobile", at: "2026-12-03", scores: [{ l: "Performance", v: 60 }, { l: "SEO", v: 100 }], labMetrics: [{ l: "Largest Contentful Paint", v: "24.5 s" }], field: [], diagnostics: [] };
  const out = M.mapPerformance(d);
  assert.equal(out.scores.find((s) => s.l === "Performance").chip, "warn");
  assert.equal(out.scores.find((s) => s.l === "SEO").chip, "ok");
  assert.throws(() => M.mapPerformance({}), M.ShapeError);
});

// --- Campaigns: missing GA metrics → "—" (not fabricated 0); real spend 0 kept ---
t("campaigns: unavailable GA metrics are '—', stored spend 0 is kept", () => {
  const out = M.mapCampaigns({ data: [{ _id: "1", name: "x", status: "active", utmSource: "ig", utmMedium: "social", spend: 0 }] });
  const row = out.rows[0];
  assert.equal(row.clicks, "—");
  assert.equal(row.bookings, "—");
  assert.equal(row.spend, 0); // genuine stored zero
  assert.equal(out.persisted, true);
});

// --- Integration status vocabulary mapping ---
t("integration status mapping is honest (pending ≠ connected)", () => {
  assert.equal(M.mapIntegrationStatus("verification_pending"), "configured_pending");
  assert.equal(M.mapIntegrationStatus("not_configured"), "not_configured");
  assert.equal(M.mapIntegrationStatus("authentication_failed"), "auth_error");
  assert.equal(M.mapIntegrationStatus("connected"), "connected");
});

// --- Overview aggregates; missing session-rate → "—" ---
t("overview aggregates sub-reports; missing conv rate → —", () => {
  const d = { traffic: { kpis: { activeUsers: 85, sessions: 183 }, trend: [], acquisition: [] }, search: { kpis: { clicks: 4, impressions: 59, ctr: 0.0678, position: 20.19 } }, conversions: { confirmedBookings: 0, byExperience: [], byDestination: [] } };
  const out = M.mapOverview(d, "7d");
  assert.equal(out.kpis.find((k) => k.key === "sessions").value, "183");
  assert.equal(out.kpis.find((k) => k.key === "conv").value, "—"); // no rate provided → not fabricated
  assert.equal(out._range, "7d"); // date range passed through
});

// --- malformed success body must NOT be accepted as connected ---
t("malformed data throws ShapeError (caller marks unavailable, not connected)", () => {
  assert.throws(() => M.mapTraffic({}, null), M.ShapeError);
  assert.throws(() => M.mapSearch(null), M.ShapeError);
});

console.log(`growthContract: ${pass} checks passed`);
