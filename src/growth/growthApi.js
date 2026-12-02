// Live data loaders for the Growth & Marketing module. These call the backend's
// admin-protected /api/admin/growth endpoints and return the provider envelope
// { available, data, status, lastUpdated }. They are wired into LIVE_SOURCES and
// are INERT until GROWTH_MODE === "production" (see provider.js).
//
// Auth + base URL reuse the admin's existing conventions (VITE_API_URL + Bearer
// token from localStorage). No Google credentials ever reach the browser; the
// browser only ever talks to our own backend.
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
  const json = await res.json().catch(() => ({}));
  return json; // standard envelope: { success, available, status, source, data, lastUpdated }
}

// Convert a backend envelope to the provider's expected return. A non-available
// envelope (pending / error / not-configured) is passed through so the page can
// show an honest state instead of fabricated data.
function envelope(json, map) {
  if (!json || json.available === false) {
    return { available: false, data: null, status: json?.status || "unavailable", lastUpdated: null, message: json?.message };
  }
  const data = map ? map(json.data) : json.data;
  return { available: true, data, status: json.status || "connected", lastUpdated: json.lastUpdated ? new Date(json.lastUpdated) : new Date() };
}

// Backend GA4 kpis come as an object of metric→number; adapt to the page's KPI
// cards. Field reconciliation is verified at enablement (see docs).
const n = (v) => (typeof v === "number" ? v.toLocaleString() : v ?? "—");

export const liveLoaders = {
  overview: async () => envelope(await call("/overview")),
  traffic: async ({ range } = {}) => envelope(await call(`/traffic?range=${range || "28d"}`)),
  realtime: async () => envelope(await call("/traffic/realtime")),
  search: async ({ range } = {}) => envelope(await call(`/search?range=${range || "28d"}`)),
  indexing: async () => envelope(await call("/indexing/sitemaps")),
  performance: async ({ url, strategy } = {}) =>
    envelope(await call("/performance/audit", { method: "POST", body: { url, strategy } })),
  conversions: async ({ range } = {}) => envelope(await call(`/conversions?range=${range || "28d"}`)),
  "seo-audit": async () => envelope(await call("/seo-audit/issues")),
  integrations: async () => {
    const json = await call("/integrations");
    // integrations returns { success, data: [...] } (always available)
    return { available: true, data: json.data, status: "connected", lastUpdated: new Date() };
  },
};

// Stateless UTM preview + campaign CRUD (used once live campaigns are enabled).
export const campaignApi = {
  buildUrl: (payload) => call("/campaigns/build-url", { method: "POST", body: payload }),
  list: (q = "") => call(`/campaigns${q}`),
  create: (payload) => call("/campaigns", { method: "POST", body: payload }),
  update: (id, payload) => call(`/campaigns/${id}`, { method: "PATCH", body: payload }),
  inspect: (url) => call("/indexing/inspect", { method: "POST", body: { url } }),
  runAudit: (urls) => call("/seo-audit/run", { method: "POST", body: { urls } }),
  testIntegration: (provider) => call(`/integrations/${provider}/test`, { method: "POST" }),
};
