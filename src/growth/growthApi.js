// Live data loaders for the Growth & Marketing module. Call the backend's
// admin-protected /api/admin/growth endpoints and return the provider envelope
// { available, data, status, lastUpdated, message }. Wired into LIVE_SOURCES;
// active only when GROWTH_MODE === "production".
//
// Contract rules (enforced here + in growthMap.js):
//  - validate HTTP success before processing the body; preserve the real reason
//  - require a valid backend envelope + expected schema; malformed ≠ connected
//  - never fabricate a lastUpdated timestamp (null unless the backend gives one)
//  - never substitute demo data or a mismatched shape (GrowthBoundary backstops)
//  - PageSpeed is NEVER auto-run on load/filter change — manual action only
import { baseUrl } from "../Redux/utils/api.js";
import * as M from "./growthMap.js";

const GROWTH_BASE = `${baseUrl}/admin/growth`;

// Returns { status, ok, json }. Throws only on network failure.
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
  let json = null;
  try { json = await res.json(); } catch { /* non-JSON body */ }
  return { status: res.status, ok: res.ok, json };
}

const UNAVAIL = (status, message, data = null) => ({ available: false, data, status, lastUpdated: null, message });
// Only set lastUpdated from the backend — never fabricate "now".
const OK = (data, json) => ({ available: true, data, status: json?.status || "connected", lastUpdated: json?.lastUpdated ? new Date(json.lastUpdated) : null });

function statusFromHttp(r) {
  if (r.status === 401 || r.status === 403) return "permission_denied";
  if (r.status === 429) return "rate_limited";
  if (r.status >= 500) return "temporarily_unavailable";
  return "temporarily_unavailable";
}

// Fetch → validate HTTP → validate envelope → map. Any failure = honest unavailable.
async function section(fetcher, mapper) {
  let r;
  try { r = await fetcher(); }
  catch (e) { return UNAVAIL("temporarily_unavailable", `Request failed: ${e.message}`); }
  if (!r.ok) return UNAVAIL(statusFromHttp(r), r.json?.message || `HTTP ${r.status}`);
  const env = r.json;
  if (!env || typeof env !== "object") return UNAVAIL("temporarily_unavailable", "Empty or non-JSON response");
  // A valid backend envelope reports availability + status explicitly.
  if (env.available === false) return UNAVAIL(env.status || "verification_pending", env.message || null);
  try { return OK(mapper(env.data, env), env); }
  catch (e) {
    // Malformed success body: do NOT classify as connected.
    return UNAVAIL("temporarily_unavailable", `Live response schema unexpected: ${e.message}`);
  }
}

export const liveLoaders = {
  overview: ({ range } = {}) =>
    section(() => call(`/overview?range=${range || "28d"}`), (d) => M.mapOverview(d, range)),
  traffic: async ({ range } = {}) => {
    let rt = null;
    try { const r = await call("/traffic/realtime"); if (r.ok && r.json?.available !== false) rt = r.json.data; } catch { /* optional */ }
    return section(() => call(`/traffic?range=${range || "28d"}`), (d) => M.mapTraffic(d, rt));
  },
  search: ({ range } = {}) => section(() => call(`/search?range=${range || "28d"}`), M.mapSearch),
  indexing: () => section(() => call("/indexing/sitemaps"), M.mapIndexing),
  conversions: ({ range } = {}) => section(() => call(`/conversions?range=${range || "28d"}`), M.mapConversions),
  "seo-audit": () => section(() => call("/seo-audit/issues"), M.mapSeoAudit),
  campaigns: () => section(() => call("/campaigns"), (data, env) => M.mapCampaigns(env)),

  // PageSpeed must NOT auto-run (quota + cost). On load we return an empty,
  // available shell so the page shows its Run form; the page triggers the actual
  // audit on an explicit button click (liveActions.runPerformanceAudit).
  performance: () => Promise.resolve({
    available: true, status: "ready", lastUpdated: null,
    data: { urls: [], lastAudit: { url: "—", strategy: "mobile", at: "—" }, scores: [], labMetrics: [], fieldAvailable: false, field: [], diagnostics: [], comparison: [], manual: true },
  }),

  integrations: async () => {
    let r;
    try { r = await call("/integrations"); } catch (e) { return UNAVAIL("temporarily_unavailable", e.message); }
    if (!r.ok) return UNAVAIL(statusFromHttp(r), r.json?.message || `HTTP ${r.status}`);
    const list = (r.json?.data || []).map((it) => ({
      name: it.name, purpose: it.purpose, status: M.mapIntegrationStatus(it.status),
      // real sync timestamp only; never fabricate one
      sync: it.lastSync ? `Last sync ${new Date(it.lastSync).toLocaleString()}` : (it.detail || "Verification pending"),
    }));
    return { available: true, data: list, status: "connected", lastUpdated: null };
  },
};

// On-demand actions (live mode): return the raw backend result for the page to handle.
export const liveActions = {
  runPerformanceAudit: async (url, strategy) => {
    const r = await call("/performance/audit", { method: "POST", body: { url, strategy } });
    if (!r.ok) throw new Error(r.json?.message || `HTTP ${r.status}`);
    if (r.json?.available === false) return { available: false, message: r.json.message, status: r.json.status };
    return { available: true, data: M.mapPerformance(r.json.data), status: r.json.status };
  },
  inspectUrl: async (url) => {
    const r = await call("/indexing/inspect", { method: "POST", body: { url } });
    if (!r.ok) throw new Error(r.json?.message || `HTTP ${r.status}`);
    return r.json;
  },
  testIntegration: async (provider) => {
    const r = await call(`/integrations/${provider}/test`, { method: "POST" });
    if (!r.ok) throw new Error(r.json?.message || `HTTP ${r.status}`);
    return r.json; // { success, provider, status, verified, lastSync }
  },
  runSeoAudit: async (urls) => {
    const r = await call("/seo-audit/run", { method: "POST", body: { urls } });
    if (!r.ok) throw new Error(r.json?.message || `HTTP ${r.status}`);
    return r.json;
  },
};

export const campaignApi = {
  buildUrl: (payload) => call("/campaigns/build-url", { method: "POST", body: payload }),
  list: (q = "") => call(`/campaigns${q}`),
  create: (payload) => call("/campaigns", { method: "POST", body: payload }),
  update: (id, payload) => call(`/campaigns/${id}`, { method: "PATCH", body: payload }),
};
