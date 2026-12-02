# Backend API Contracts & Dependency Matrix (proposed — not implemented)

All endpoints are **server-side**, behind the existing admin auth + admin-authorization
middleware. Private Google credentials live only on the server (DigitalOcean). The admin
frontend calls these, never Google directly.

## Dependency matrix
| Section | Needs new endpoint | Reuses existing | Upstream | Blocking gap |
|---|---|---|---|---|
| Overview | aggregator | bookings, GA4, GSC | mixed | all below |
| Traffic | yes | — | GA4 Data API | GA4 server client |
| Search | yes | — | Search Console API | GSC server client |
| Indexing | yes | — | GSC URL Inspection | per-URL quota |
| Performance | yes | — | PageSpeed Insights (+ opt CrUX) | API key wiring |
| Conversions | yes | booking/payment models | internal DB + GA4 events | client events (ph.3) |
| Campaigns | yes (model) | published content APIs | internal store + GA4 | campaign model |
| SEO Audit | yes (engine) | — | internal crawler | crawl service |
| Integrations | yes (verify) | — | each provider | live verification |

## Endpoint template
Every endpoint documents: route · method · admin permission · params · response · data source ·
validation · pagination · caching · rate limit · timeout · errors · freshness · sync.

## Representative contracts
### `GET /api/admin/growth/traffic`
- Perm: `admin:growth:read`. Params: `range`, `compare?`, `contentType?`.
- Response: `{ kpis[], trend[], acquisition[], devices[], geoCountry[], geoCity[], landing[] }`.
- Source: GA4 Data API (`runReport`, `runRealtimeReport`). Validation: whitelist dimensions/metrics.
- Pagination: landing/geo `limit`/`offset`. Caching: 10 min (realtime: none). Rate: respect GA4 quota.
- Timeout: 15s → 504 upstream_timeout. Errors: auth/permission/quota mapped (see Integrations).
- Freshness: GA4 near-realtime; historical settles ~24–48h.

### `GET /api/admin/growth/search`
- Params: `range`, `dimension=query|page|country|device`, `compare?`.
- Response: `{ kpis[], series{clicks,impr,pos}, rows[] }`. Source: Search Console `searchanalytics.query`.
- Freshness: 2–3 day lag. Rows paginated. Cache 1h.

### `POST /api/admin/growth/indexing/inspect`
- Body `{ url }` (must be an allowlisted site URL). Source: `urlInspection.index.inspect`.
- Response: verdict/coverage/canonical/crawl/robots/fetch. Rate-limit per-URL quota; cache result 6h.

### `POST /api/admin/growth/performance`
- Body `{ url(allowlisted), strategy }`. Source: PageSpeed Insights. Timeout 60s.
- Response: lab scores + metrics + diagnostics; CrUX field if available (else insufficient).

### `GET /api/admin/growth/conversions`
- Params `range`. Source: booking/payment DB (authoritative) + GA4 funnel events.
- Response: rates{session,experienceView,checkout}, kpis, funnel[], by{experience,destination,channel}.
- Financials from DB only; refund-aware; gross and commission separate.

### Campaigns model (proposed, not created this phase)
`Campaign { id, name(unique), status, utmSource, utmMedium, utmCampaign, utmContent?, utmTerm?,
destinationUrl, spend?, createdBy, createdAt, archivedAt? }` + CRUD under `/api/admin/growth/campaigns`.
Do not migrate production schema in this phase.

### `GET /api/admin/growth/integrations/status`
- Returns real per-provider verification: `connected` only after a successful live response;
  otherwise `configured_pending | not_configured | auth_error | permission_error | quota_error | stale`.
