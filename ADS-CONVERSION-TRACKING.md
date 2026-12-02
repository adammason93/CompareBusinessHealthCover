# Google Ads lead conversion tracking

Google Ads account 577-144-7899, conversion ID `AW-18567376385`.

## How a lead is recorded

1. The visitor submits the quote form or a contact form. The server saves the lead.
2. `pushLeadSubmitted()` (`src/app/config/analytics.ts`) runs once, after the server returns 200:
   - pushes `lead_submitted` to the dataLayer. The live GTM container uses it for the GA4 `generate_lead` tag.
   - calls `gtag('event', 'conversion', { send_to: 'AW-18567376385/0etNCNOM3rUdEIHczpVF', transaction_id: <quote reference> })`.
     This is the Google Ads conversion action **submit_lead_form**, which is the only primary lead conversion.
3. `index.html` loads gtag.js for `AW-18567376385` after the Consent Mode defaults (all denied). Nothing changes consent.

The GTM container (GTM-N8DQGZQK) has no Google Ads conversion tag, so the conversion is sent from site code.
**Do not also add an Ads conversion tag for submit_lead_form in GTM**, or leads would be counted twice
(the shared `transaction_id` should make Google drop the repeat, but don't rely on it).

## Consent (PECR / UK GDPR)

- Consent Mode v2 applies as before. With marketing cookies declined, Google gets only a cookieless ping (no cookies, no contact details).
- Hashed contact details for enhanced conversions are attached only when marketing cookies are accepted (`hasMarketingConsent()`).
  They only take effect once enhanced conversions is switched on in Google Ads (Goals > Settings), which needs Adam to accept the customer data terms.
- The lead record stores `gclid` / `gbraid` / `wbraid` only when marketing cookies were accepted, plus `adConsent` true/false.
  Use only rows with `adConsent = true` for any offline conversion upload.
  (`landingUrl`, saved with every lead before this change, also contains the gclid. Don't use it for upload unless `adConsent` is true.)
- Paid clicks (a gclid in the landing URL) are now labelled source `PPC`. Before, auto-tagged ad clicks without UTMs were labelled `Organic`.

## Verify a conversion

Local, no real lead: build, serve `dist`, run a headless browser with the lead POST faked and Google pings blocked.
Expect one `pagead/conversion/18567376385/?...label=0etNCNOM3rUdEIHczpVF&oid=<reference>` request per lead, with `gclaw=<gclid>`.
Live: Google Ads > Goals > Conversions > submit_lead_form, status moves from "No recent conversions" / "Inactive" to "Recording conversions"
once a real ad-click lead arrives. Tag Assistant (tagassistant.google.com) on the live site shows the "Google Ads Conversion" event after a submit.
Leads from clicks that declined cookies may not be attributed.

## Offline upload (not built)

Possible later using `adConsent = true` leads with a `gclid`, uploaded to a separate "offline" conversion action
(for example "qualified lead" or "sale"). Worth doing once leads exist and Matt can say which became customers.
