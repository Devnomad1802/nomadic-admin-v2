// Replaceable data provider for the Growth & Marketing module.
//
// TODAY: every section is served from centralized demo fixtures and clearly
// labeled "Demo data". NO live Google Analytics / Search Console / PageSpeed /
// CrUX / backend calls are made from this interface phase.
//
// LATER: flip a section's entry in LIVE_SOURCES to a real service function
// (see docs/growth-marketing/data-contracts.md). The page components never
// change — they read { data, source, lastUpdated, loading, error, available }.
//
// Honesty guarantees enforced here:
//  - demo data is never presented as live (source === "demo" => "Demo data" badge)
//  - a live source that errors surfaces the error; it NEVER silently falls back
//    to demo and mislabels it as live
//  - a disconnected integration returns available:false => "configuration pending"
import { useEffect, useMemo, useState } from "react";
import * as demo from "./demoData.js";
import { liveLoaders } from "./growthApi.js";

// Module mode. Controlled by the Vercel build-time env var VITE_GROWTH_MODE.
//  - "demo" (default, incl. when the var is unset): every section resolves from
//    labeled demo fixtures (review layouts).
//  - "production": demo is NEVER shown. A section with no wired/healthy live
//    source renders an honest unavailable/configuration state — it never silently
//    falls back to mock data, and distinguishes "unavailable" from a real zero.
//
// Activation is therefore a reversible Vercel env toggle (set VITE_GROWTH_MODE=
// production + redeploy), NOT a code edit. Anything other than exactly
// "production" — including unset — stays "demo", so the default is always safe.
export const GROWTH_MODE =
  import.meta.env.VITE_GROWTH_MODE === "production" ? "production" : "demo";
export const GROWTH_DEMO = GROWTH_MODE === "demo"; // back-compat alias

// section key -> demo fixture
const DEMO_SOURCES = {
  overview: demo.overview,
  traffic: demo.traffic,
  search: demo.search,
  indexing: demo.indexing,
  performance: demo.performance,
  conversions: demo.conversions,
  campaigns: demo.campaigns,
  "seo-audit": demo.seoAudit,
  integrations: demo.integrations,
};

// section key -> live service loader. null = not yet wired (config pending).
// Each loader, when added, must return the same shape the page expects and
// must throw on failure instead of returning demo data.
// Wired to the backend admin Growth endpoints. INERT while GROWTH_MODE==="demo".
// Each loader returns an envelope { available, data, status, lastUpdated }.
const LIVE_SOURCES = {
  overview: liveLoaders.overview,
  traffic: liveLoaders.traffic,
  search: liveLoaders.search,
  indexing: liveLoaders.indexing,
  performance: liveLoaders.performance,
  conversions: liveLoaders.conversions,
  campaigns: liveLoaders.campaigns,
  "seo-audit": liveLoaders["seo-audit"],
  integrations: liveLoaders.integrations,
};

// Hook consumed by every Growth page.
export function useGrowthData(section, { range } = {}) {
  const [state, setState] = useState({
    data: null,
    source: "demo",       // "demo" | "live"
    available: false,     // is a real/usable source connected?
    lastUpdated: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));

    const live = LIVE_SOURCES[section];
    const useLive = !GROWTH_DEMO && typeof live === "function";

    if (useLive) {
      Promise.resolve(live({ range }))
        .then((result) => {
          if (!alive) return;
          // Loaders return an envelope { available, data, status, lastUpdated }.
          // An unavailable envelope is an honest pending/error state, NOT an error
          // and NEVER demo data.
          if (result && typeof result === "object" && "available" in result) {
            setState({
              data: result.available ? result.data : null,
              source: "live",
              available: !!result.available,
              lastUpdated: result.lastUpdated || null,
              loading: false,
              error: null,
            });
          } else {
            setState({ data: result, source: "live", available: true, lastUpdated: new Date(), loading: false, error: null });
          }
        })
        .catch((err) => {
          if (!alive) return;
          // NEVER mislabel demo as live — surface the failure instead.
          setState({ data: null, source: "live", available: false, lastUpdated: null, loading: false, error: err?.message || "Live source error" });
        });
    } else if (GROWTH_MODE === "production") {
      // Production with no healthy live source: honest unavailable state.
      // No demo substitution, and "unavailable" is NOT a zero.
      const t = setTimeout(() => {
        if (!alive) return;
        setState({ data: null, source: "live", available: false, lastUpdated: null, loading: false, error: null });
      }, 60);
      return () => { alive = false; clearTimeout(t); };
    } else {
      // Demo path. Small timeout mimics async so loading states are exercised.
      const t = setTimeout(() => {
        if (!alive) return;
        setState({
          data: DEMO_SOURCES[section] ?? null,
          source: "demo",
          available: false,       // demo is not a connected live source
          lastUpdated: new Date(),
          loading: false,
          error: null,
        });
      }, 120);
      return () => { alive = false; clearTimeout(t); };
    }

    return () => { alive = false; };
  }, [section, range]);

  return state;
}

// Static helper for non-hook consumers (e.g. the overview integration strip).
export function getDemo(section) {
  return DEMO_SOURCES[section] ?? null;
}

// Human label for a data source — pages show this verbatim.
export function sourceLabel(source, available) {
  if (source === "live" && available) return "Live data";
  if (source === "live" && !available) return "Source error";
  return "Demo data";
}

// Normalize an integration status into { label, tone } — never "Connected"
// unless a live API response has actually been verified upstream.
// Phase 2: the real setup is "credentials configured, server verification
// pending", so the default statuses are *_pending, NOT connected.
export function integrationStatus(status) {
  switch (status) {
    case "connected":         return { label: "Connected", tone: "ok" };        // only after a verified live response
    case "configured_pending":return { label: "Configured · verification pending", tone: "warn" };
    case "backend_pending":   return { label: "Existing backend · reporting verification pending", tone: "warn" };
    case "stale":             return { label: "Stale · re-auth", tone: "warn" };
    case "auth_error":        return { label: "Authentication error", tone: "err" };
    case "permission_error":  return { label: "Permission error", tone: "err" };
    case "quota_error":       return { label: "Quota exceeded", tone: "err" };
    case "not_configured":    return { label: "Not configured", tone: "mut" };
    default:                  return { label: "Configuration pending", tone: "mut" };
  }
}

// Honest result for a Test Connection / Sync Now action while no backend exists.
// Returns a message the UI shows verbatim — it never reports success.
export function runIntegrationAction(kind, name) {
  return {
    ok: false,
    pending: true,
    message: `${kind} for "${name}" is not available yet — backend verification is not implemented in this phase. No live call was made.`,
  };
}

export function useMemoRange(initial = "28d") {
  return useState(initial);
}

export const RANGE_OPTIONS = [
  { k: "today", label: "Today" },
  { k: "yesterday", label: "Yesterday" },
  { k: "2d", label: "Last 2 days" },
  { k: "3d", label: "Last 3 days" },
  { k: "7d", label: "Last 7 days" },
  { k: "14d", label: "Last 14 days" },
  { k: "28d", label: "Last 28 days" },
  { k: "30d", label: "Last 30 days" },
  { k: "90d", label: "Last 90 days" },
];
