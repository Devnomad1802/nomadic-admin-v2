# Metric & Data-Source Definitions

Each metric lists: definition · source · period. Shown in-UI as KPI tooltips.

## Conversion (the corrected core)
| Metric | Formula | Source | Note |
|---|---|---|---|
| Session conversion | confirmed bookings ÷ sessions | backend bookings ÷ GA4 sessions | 142 ÷ 24,880 = **0.57%** |
| Experience-view conversion | confirmed bookings ÷ experience_view events | backend ÷ GA4 event | 142 ÷ 12,400 = 1.15% |
| Checkout completion | confirmed payments ÷ checkout_start | backend ÷ GA4 event | 142 ÷ 880 = 16.14% |
| Checkout abandonment | (checkout_start − confirmed) ÷ checkout_start | backend + GA4 | 83.9% |

Attribution scope: last-non-direct channel, booking period = selected range, confirmed = paid &
not test & not void. Gross booking value and platform commission are reported as **separate** fields.

## Traffic (GA4)
Active users, new users, returning users, sessions, engaged sessions (>10s / conversion / 2+ views),
page views, engagement rate (engaged ÷ sessions), avg engagement time. Realtime = last 30 min,
reported separately from historical. Geography and device from GA4 dimensions.

## Search (Search Console)
Clicks, impressions, CTR (clicks ÷ impressions), average position (NOT a realtime ranking). Data
lags 2–3 days; rare queries may be withheld (privacy thresholds).
Opportunity rules: **high-impr-low-CTR** = impressions ≥ 20,000 AND CTR < 1.5%; **striking-distance**
= average position between 4 and 20.

## Indexing (Search Console URL Inspection)
Counts are over **inspected** URLs only, never a site-wide total. States: indexed / not-indexed /
excluded (intentional, e.g. redirect/canonical) / unknown-uninspected. Unknown ≠ not-indexed.

## Performance (PageSpeed / CrUX)
Lab = Lighthouse (FCP, Speed Index, TBT, LCP, CLS) for a single run, by strategy (mobile/desktop).
Field = CrUX real-user (LCP, INP, CLS, TTFB). "Insufficient field data" where CrUX lacks a sample;
never rendered as 0. Lab and field are never merged.

## Financial (backend-authoritative)
Confirmed bookings, gross booking value, platform commission — from the booking/payment DB.
Refund/GST/commission/payout definitions are read-only; this module does not change them.
No personal customer data is sent to Google Analytics.
