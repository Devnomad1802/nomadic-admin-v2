# Growth & Marketing — Data Contracts

Each section's live loader (added later to `LIVE_SOURCES` in `provider.js`) must return
the same shape the demo fixture returns. Loaders MUST throw on failure — the provider
never substitutes demo data for a failed live call.

## overview
`{ kpis:[{key,label,value,delta?,dir?,note?}], trend:[number], channels:[{l,v}], topPages:[{page,clicks,ctr}], issues:[{sev,title,where}], integrations:[{name,status}] }`
Source: GA4 (users/sessions), Search Console (clicks/impr/ctr/pos), backend (bookings/conversion).

## traffic  — GA4 Data API
`{ kpis:[...], realtime:number, devices:[{l,v,c}], landing:[{page,type,sessions,eng,conv}] }`
`realtime` must be labeled realtime, distinct from historical.

## search  — Search Console API
`{ kpis:[...], trend:[number], rows:[{query,clicks,impr,ctr,pos,opp}] }`
`pos` = average position, NOT a realtime ranking. No volume/difficulty/competitor fields.

## indexing  — Search Console URL Inspection (per-URL only)
`{ kpis:[{..unknown note}], rows:[{url,status,chip,canonical,crawl}] }`
Counts are over inspected URLs only — never a site-wide index total. Unknown ≠ not-indexed.

## performance  — PageSpeed Insights
`{ scores:[{l,v,chip}], vitals:[{l,v,chip}], diagnostics:[{title,sub,chip}] }`
Field vitals may be "Insufficient field data" — never a 0 score. Lab vs field kept distinct.

## conversions  — backend-authoritative
`{ kpis:[...], funnel:[{stage,n,pct}] }`
Confirmed bookings from backend, excluding test/unpaid. Booking value separate from commission.

## campaigns
`{ rows:[{name,sm,clicks,sessions,bookings,cat}] }`  UTM-attributed; bookings from backend.

## seo-audit
`{ summary:{high,med}, rows:[{issue,sev,url,status}] }`  Locally audited, explainable.

## integrations
`[{ name, purpose, status, sync }]`  status ∈ connected|stale|auth_pending|not_configured|error.
`connected` only when genuinely verified upstream.
