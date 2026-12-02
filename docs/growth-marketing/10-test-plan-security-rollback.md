# Integration Test Plan · Security Review · Rollback · Pending Checklist

## Integration test plan (connectivity phase)
1. **Smoke, per provider** — call each backend endpoint; assert 200 + expected shape; assert the
   Integrations status flips to "Connected" ONLY on a verified live response.
2. **Auth/permission/quota** — revoke SA access → expect `permission_error`; exhaust quota →
   `quota_error`; bad creds → `auth_error`. UI shows the distinct state, never demo data.
3. **Freshness** — Search Console 2–3 day lag reflected; GA4 realtime vs historical correct.
4. **Indexing** — inspect an allowlisted URL only; non-allowlisted rejected; redirect shows
   "Excluded (intentional)".
5. **Performance** — mobile/desktop runs; CrUX insufficient → text, not 0; timeout → honest state.
6. **Conversions** — confirmed count/financials reconcile with the booking DB; funnel one cohort;
   gross ≠ commission.
7. **Production mode** — with a provider down, that section shows Unavailable while others keep working.
8. **Regression** — existing admin modules (Dashboard, Analytics, Bookings, SEO, Settings) unaffected.

## Security review (this phase)
- No private credentials requested, embedded, uploaded, or logged. None enter the frontend bundle.
- No direct browser→Google calls. No secrets in URLs/query strings. No PII in fixtures or exports.
- Demo exports clearly labeled `*-DEMO-export.json`; blob download only, no external send.
- Future SEO-audit crawler spec includes: URL allowlisting, redirect validation, **SSRF protection**
  (block private/loopback IPs, metadata endpoints), request/size/time limits, safe crawl boundaries.
- Backend/client/host repos untouched; no schema migration; no OAuth/Razorpay/booking/payment change.

## Rollback plan
- Change is additive and isolated to `src/growth/` + Phase 1 route/sidebar wiring.
- Revert = drop the `/growth*` routes + the one sidebar entry, or revert this branch's commits /
  close the PR. No data migration, no backend/deploy change to undo. Global theme never touched.
- `GROWTH_MODE` stays `"demo"`; flipping to `"production"` is the deliberate go-live switch.

## Pending connectivity checklist (blocks go-live)
- [ ] Service-account JSON on the Droplet (secure path, chmod 600).
- [ ] Server env vars set (section 09); service restart (separate approval).
- [ ] Backend Growth endpoints implemented per section 08.
- [ ] GA4 / GSC / PageSpeed verified via `integrations/status` (real 200s).
- [ ] CrUX key decided (optional).
- [ ] Client analytics events emitted (section 07).
- [ ] Campaign model + CRUD (section 08) before "persisted" is claimed.
- [ ] Flip `GROWTH_MODE` to `"production"` and wire `LIVE_SOURCES`.
- [ ] Final regression + approval before merge/deploy.

## QA run (this phase)
- `npm run build`: **pass**. Lint: no root ESLint config present (pre-existing, repo-wide).
- Manual browser QA: all nine pages, routing, filters, date range, table headings/sort/pagination,
  UTM generation + validation, metric math, chart legends/axes, integration states, demo vs
  production states, loading/error/empty, responsive 375/desktop — verified. Screenshots in the PR.
