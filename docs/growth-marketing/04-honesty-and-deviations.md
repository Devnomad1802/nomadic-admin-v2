# Growth & Marketing — Honesty Guards & Design Deviations

## Honesty guards (enforced in code)
- **Demo never shown as live.** `provider.sourceLabel()` renders "Demo data" for every
  demo-sourced section; a "Demo data" chip sits in each page header.
- **No silent demo fallback.** A failed live call surfaces `ErrorState` ("Demo data is not
  substituted for a failed live call") — it does not quietly swap in fixtures.
- **Disconnected integrations → "Configuration pending"**, never "Connected" unless genuinely
  verified. `integrationStatus()` maps auth_pending / not_configured / stale honestly.
- **CrUX "Insufficient field data" ≠ 0.** Performance vitals render the text, not a zero.
- **Unknown ≠ not-indexed.** Indexing KPIs separate Unknown from Excluded; copy states it.
- **Search position ≠ realtime ranking.** Search page footnote; no volume/difficulty/competitor data.
- **Backend-authoritative bookings**, with attributed booking value kept separate from NT commission.
- **Test/Sync actions** report configuration-pending; no successful live connection is simulated.
- **No credentials** are entered anywhere in this interface.

## Functional (no dead UI)
Search, sortable headers, pagination, date-range selector, content-type filter, mobile/desktop
PageSpeed toggle, URL inspection form, UTM builder with live generation + clipboard copy,
JSON export (filename marked `-demo`). No fake success toasts.

## Design deviations from Stitch
- Translated to native React + MUI (no copied Tailwind/HTML), reusing the existing admin shell
  and Analytics card conventions rather than a second app shell.
- Rust accent `#CD482A` and tokens are **module-scoped** (`src/growth/theme.js`); the global
  MUI primary `#58C5DA` is untouched.
- Some Stitch screens used generic Bali/Ubud sample URLs; replaced with Nomadic Townies demo
  content (cosmetic).

## Out of scope this phase (per brief)
No live Google/PageSpeed/CrUX calls; no credential upload or DO/env/backend changes; no
Razorpay/booking/GST/invoice/commission/payout/refund changes; no prod migration; no deploy;
no merge to main. Client/backend/host repos untouched.
