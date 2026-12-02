# Phase 2 — Changes & Current Implementation Audit

## Audit result (what is real vs mocked)
**Every one of the nine sections is demo-only.** No Growth backend endpoint, no live
GA4 / Search Console / PageSpeed / CrUX call, and no campaign persistence exist. A
rendered page does NOT imply an implemented backend. Confirmed-booking/financial figures
shown are demo stand-ins for the existing backend booking DB, which this phase does not call.

Admin stack unchanged: React 18 / Vite 5 / MUI 5.15 / Recharts / RTK / Router 6. No global
theme, existing route, slice, or other module was modified. Backend/client/host repos untouched.

## Corrections applied this phase
### Overview
- Booking conversion fixed: **0.57%** = 142 ÷ 24,880 sessions (was 0.77%). Numerator/denominator
  and period surfaced in KPI note + tooltip. Session vs experience-view conversion separated.
- Top **Experiences / Hosts / Destinations / Content** split into distinct tables (no hosts/blogs
  under experiences).
- Charts: dated X-axis, legend, axis unit, current-vs-previous-period comparison line.
- Acquisition labels no longer clipped (interval=0, axis height).
- SEO issues link to their detail tab; integration health shows the honest statuses.

### Traffic
- Realtime/historical contradiction resolved: historical "Active users" KPI follows the period;
  a separate Realtime card shows its 30-minute window, labeled "not historical".
- Added new/returning users, sessions, engaged sessions, page views, engagement rate, avg time;
  acquisition, country, city, device; dated trend; full column headings; metric tooltips.
- Route-classification caveat shown (validate demo `/experiences/` paths vs production).

### Search
- Selectable metrics (clicks / impressions / CTR / position) drive the trend; dated series + legend;
  position chart noted "lower is better".
- Breakdown tabs: Queries / Pages / Countries / Devices, each with full headings.
- Opportunity rules documented and applied (high-impr-low-CTR, striking-distance). Delay/coverage note.
- No keyword volume/difficulty/competitor data.

### Indexing
- Known-URL inventory + inspected counts; Unknown/uninspected separated from not-indexed.
- Per-URL inspection results drawer (verdict, coverage, canonical, last crawl, inspected, robots, fetch).
- Sitemap monitoring (submitted/last read/discovered/errors/status); inspection history; state filter.
- Intentional redirects labeled "Excluded (intentional)", not errors. No unsupported auto-indexing.

### Performance
- Known-URL selector + validated custom URL input; visible Mobile/Desktop toggle; Run action
  (honest demo — no live call); tested-URL label + audit timestamp.
- Lab (Lighthouse) metrics separated from CrUX field; "Insufficient field data" never shown as 0;
  CrUX config-pending path; diagnostic detail drawer; URL comparison table; recommendations.

### Conversions
- Session / experience-view / checkout-completion rates separated, each with num ÷ den + definition.
- Single attributable cohort funnel with named events and drop-off; abandonment.
- Confirmed bookings backend-authoritative; gross value separate from platform commission.
- By experience / destination / channel breakdowns.

### Campaigns
- utm_campaign now required; utm_source/medium required; utm_content/utm_term optional; existing
  query params preserved; destination URL validated; published-content selector.
- Status + spend columns; full headings; outbound clicks distinguished from GA4 sessions.
- Honest "not persisted" note; backend campaign model/API specified (not built).

### SEO Audit
- Severity / page-type / status filters; evidence, affected URL, recommended fix, last-checked;
  issue history; detail drawer; honest Re-check (queued, engine not built); link to Web SEO editor.

### Integrations (critical)
- Removed the "Connected + configuration-pending" contradiction. Statuses now: GA4 / Search Console /
  PageSpeed = "Configured · verification pending"; CrUX = "Not configured"; Booking = "Existing
  backend · reporting verification pending". No fake sync timestamps. Test/Sync return honest pending.
  Error taxonomy added (auth / permission / quota / stale).

### Global
- Demo exports renamed `*-DEMO-export.json`. Honest `UnavailableState` (production, distinct from zero).
  No floating/dead controls. Metric tooltips. Responsive 375–1440 verified.

## Files
- `src/growth/demoData.js`, `provider.js`, `ui.jsx`, `pages.jsx` — corrected.
- `docs/growth-marketing/05..13` — this phase's specs & plans.
- No changes outside `src/growth/` except the Phase 1 route/sidebar wiring (unchanged here).
