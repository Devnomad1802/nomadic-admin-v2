# DigitalOcean Credential & Server Configuration Requirements

For the next (connectivity) phase. **No credentials are handled in this phase.** The admin
frontend (Vercel) never receives Google secrets; all Google calls run on the backend Droplet.

## Current configuration (provided)
- Google Cloud project: `nomadic-townies-498019`
- GA4 property ID: `564813108` · measurement ID `G-NKB2L80SYS`
- Search Console property: `sc-domain:nomadictownies.com`
- Service account: `nomadic-growth-analytics@nomadic-townies-498019.iam.gserviceaccount.com`
- Backend: DigitalOcean Droplet · Admin frontend: Vercel

## Server-only environment variables (backend Droplet)
| Var | Purpose |
|---|---|
| `GOOGLE_CLOUD_PROJECT` | nomadic-townies-498019 |
| `GOOGLE_APPLICATION_CREDENTIALS` | absolute path to the service-account JSON on the Droplet |
| `GA4_PROPERTY_ID` | 564813108 |
| `GSC_SITE_URL` | sc-domain:nomadictownies.com |
| `PAGESPEED_API_KEY` | PageSpeed Insights key |
| `CRUX_API_KEY` | only if a dedicated CrUX key is configured |

## Handling rules
- Service-account JSON: upload directly to the Droplet (e.g. `/etc/nomadic/secrets/…json`,
  `chmod 600`, owned by the service user). **Never** commit it, never place it in the frontend
  build, never log its contents, never paste it into chat or a ticket.
- Vercel (admin) gets **no** Google secret — only the backend base URL.
- Grant the service account read access to the GA4 property and Search Console property.
- Rotate keys via Google Cloud if exposed; update the Droplet env and restart the service
  (restart is a separate approved op, not part of this phase).
