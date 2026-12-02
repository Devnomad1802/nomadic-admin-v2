# Required Analytics Event Specification (client, future phase)

The client repo is READ-ONLY this phase. These events must be emitted by the public site
before live conversion reporting is accurate. Confirmed payment is backend-authoritative;
GA4 events supply the top of the funnel only.

| Event | Fires when | Key params | Dedup key |
|---|---|---|---|
| `experience_view` | Experience detail page viewed | experience_id, slug, destination_id, host_id | session_id + experience_id (once/session) |
| `batch_select` | A batch/date is selected | experience_id, batch_id, price | session_id + batch_id |
| `booking_start` | Booking flow entered | experience_id, batch_id | session_id + booking_draft_id |
| `checkout_start` | Checkout/payment screen reached | booking_draft_id, amount | booking_draft_id |
| `payment_confirmed` | **Backend** confirms paid booking | booking_id (server) | booking_id (authoritative) |

Rules
- `payment_confirmed` is recorded server-side from the payment record, not from a client event,
  to avoid inflation and to stay refund-aware.
- Attribution: capture `utm_*` + landing referrer on first session touch; last-non-direct for credit.
- Deduplicate per the keys above; a reloaded page must not double-count a stage.
- **No PII** (name, email, phone) in any GA4 event or user property.
- Funnel uses one attributable cohort (session → … → booking), never mixed aggregates.
