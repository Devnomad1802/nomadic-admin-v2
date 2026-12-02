# Admin — Live Integration Wiring

The admin Growth module now has a live data path wired to the backend's
admin-protected `/api/admin/growth/*` endpoints. It is **inert until
`GROWTH_MODE === "production"`** in `src/growth/provider.js` (default `"demo"`),
so demo behavior is unchanged.

## How it works
- `src/growth/growthApi.js` — `liveLoaders` call the backend via the existing
  `baseUrl` (`VITE_API_URL`) with the Bearer token from `localStorage`. The
  browser only ever talks to our own backend; **no Google credentials reach the
  frontend**.
- Each loader returns the provider envelope `{ available, data, status, lastUpdated }`.
  A non-available envelope (pending / error / not-configured) is passed through so
  the page shows an honest state — never fabricated data.
- `provider.js` → `LIVE_SOURCES` is wired to these loaders. `useGrowthData` honors
  the envelope's `available`/`lastUpdated`.
- `campaignApi` exposes build-url / campaign CRUD / inspect / run-audit / test for
  when live campaigns are enabled.

## Mode toggle (Vercel env)
`GROWTH_MODE` is driven by the build-time env var **`VITE_GROWTH_MODE`**:
- unset or anything other than `"production"` → `"demo"` (always-safe default).
- `"production"` → live mode (no demo; honest unavailable states for unwired/unhealthy sources).

Activation is a reversible Vercel env change + redeploy — not a code edit.

## Go-live
1. Deploy + enable the backend (`GROWTH_INTEGRATION_ENABLED=true`) and verify each
   provider returns a real 200 (see backend `deployment-runbook.md`).
2. Set Vercel env `VITE_GROWTH_MODE=production` (production target) on the `admin`
   project and trigger a production redeploy. To revert: remove the var (or set it
   to `demo`) and redeploy.
3. Reconcile live data field shapes with the page shapes (verified at enablement —
   backend `data` shapes are documented in the backend `api.md`). Any field mapping
   gaps are adjusted in `growthApi.js` envelope mappers.

## Safety
- Demo mode default → zero change to the reviewed UI.
- Production mode never shows demo; sections without a healthy source show the
  honest `UnavailableState` (distinct from zero).
- 401/403 from the backend clears the path honestly; no silent demo fallback.
