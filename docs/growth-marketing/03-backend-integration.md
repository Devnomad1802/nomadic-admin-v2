# Growth & Marketing — Backend Integration Spec (NEXT PHASE — not implemented)

Proposed only. No backend/client/host code was written this phase.

## Why a backend proxy
Private Google service-account credentials and API keys must NEVER enter the frontend
bundle or browser. All Google API calls (GA4, Search Console, PageSpeed, CrUX) run
server-side; the admin calls our own authenticated endpoints.

## Proposed admin-only endpoints (behind existing admin auth middleware)
| Section | Endpoint | Upstream |
|---|---|---|
| traffic | `GET /api/admin/growth/traffic?range=` | GA4 Data API |
| search | `GET /api/admin/growth/search?range=` | Search Console |
| indexing (inspect) | `POST /api/admin/growth/indexing/inspect {url}` | SC URL Inspection |
| performance | `POST /api/admin/growth/performance {url,strategy}` | PageSpeed Insights |
| conversions | `GET /api/admin/growth/conversions?range=` | internal booking DB (authoritative) |
| campaigns | `GET /api/admin/growth/campaigns?range=` | GA4 + booking DB |
| integrations | `GET /api/admin/growth/integrations/status` | real verification per provider |

## Tracking gaps to close (client repo, future)
Funnel stages require events: experience_view, batch_select, booking_start,
checkout_start, payment_confirmed — mapped to confirmed bookings in the backend.

## Rules
- Secrets only in backend env / secret store; never logged.
- No personal customer data in fixtures or logs.
- Integration status endpoint must return real verification — never a simulated "connected".
- Booking value and NT commission remain separate fields.
