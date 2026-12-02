# Growth & Marketing — Phase 0/1 Audit

## Admin repository (implementation target: `nomadic-admin-v2`)

| Area | Finding |
|---|---|
| Framework | React 18.2 + Vite 5.0 |
| UI library | MUI 5.15 |
| Charts | Recharts 3.8 |
| State | Redux Toolkit 1.9 + redux-persist (key `root`, whitelist `global`,`users`) |
| Routing | React Router 6.21 — flat routes nested under `<ResponsiveDrawer/>` inside `<PrivateRoutes/>` in `src/App.jsx` |
| Auth/authz | `src/Routes/PrivateRoutes.jsx` gate on `state.users.isLoggedIn`; redirects to `/login` |
| App shell | `src/Pages/Parent.jsx` — 240px drawer, `array2` nav list `{name, link1}` rendered via `NavLink` |
| Reporting reference | `src/Pages/Analytics.jsx` (accent `#CD482A`, 16px white cards) |
| HTTP | RTK Query `src/Redux/utils/api.js` |

### Reusable / observed
- MUI tables, dialogs, drawers, TablePagination already used across admin.
- Recharts already a dependency (Analytics).
- Theme global primary is `#58C5DA` — **not modified**; Growth uses module-scoped rust tokens only.

### Gaps (future phases)
- No GA4 / Search Console / PageSpeed / CrUX service layer exists yet — documented in `data-contracts.md`.
- Conversion funnel tracking events not yet emitted by the client (client repo is READ-ONLY this phase).

## Other repositories — READ ONLY this phase
- Backend/server, client (public site), host dashboard: **not modified**. Required backend endpoints are specified in `backend-integration.md` for the next phase; no code was written there.

## Regression risk
- Additive only: one sidebar entry, nine routes, one new `src/growth/` directory. No existing route, component, slice, or theme value changed. `npm run build` passes.
