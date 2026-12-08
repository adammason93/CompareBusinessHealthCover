/** Google Tag Manager / GA4 / Google Ads lead events from the website. */

export const LEAD_SUBMITTED_EVENT = "lead_submitted";

/** Google Ads account conversion ID (customer 577-144-7899), loaded in index.html. */
export const GOOGLE_ADS_ID = "AW-18567376385";

/** Google Ads conversion action "submit_lead_form" (primary conversion for leads). */
export const GOOGLE_ADS_LEAD_CONVERSION = `${GOOGLE_ADS_ID}/0etNCNOM3rUdEIHczpVF`;

type LeadType = "quote" | "contact";

/** Contact details from the submitted form, used for Google Ads enhanced conversions. */
export type LeadUserData = {
  email?: string | null;
  phone?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  postcode?: string | null;
};

type GtagFn = (...args: unknown[]) => void;

/**
 * True when the visitor has allowed marketing cookies and the choice is still
 * inside the six-month window. Mirrors the consent restore logic in index.html
 * and CookieManager.tsx, which feed Google Consent Mode.
 */
export function hasMarketingConsent(): boolean {
  try {
    const ttl = 180 * 24 * 60 * 60 * 1000;
    const date = localStorage.getItem("cookieConsentDate") || sessionStorage.getItem("cookieConsentDate");
    const time = date ? Date.parse(date) : NaN;
    if (!Number.isFinite(time) || Date.now() - time >= ttl) return false;
    const consent = localStorage.getItem("cookieConsent") || sessionStorage.getItem("cookieConsent");
    const prefs = JSON.parse(localStorage.getItem("cookiePreferences") || "{}");
    return consent === "accepted" || prefs.marketing === true;
  } catch {
    return false;
  }
}

/** UK numbers to E.164 (+44...), which is what Google matches on. */
function toE164(phone: string): string | undefined {
  const digits = phone.replace(/[^\d+]/g, "");
  if (!digits) return undefined;
  if (digits.startsWith("+")) return digits.length >= 8 ? digits : undefined;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (digits.startsWith("0")) return `+44${digits.slice(1)}`;
  return undefined;
}

/** Split a single "Full name" field into first and last name. */
export function splitName(full: string | null | undefined): { firstName?: string; lastName?: string } {
  const parts = (full || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return {};
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") || undefined };
}

function buildUserData(u: LeadUserData): Record<string, unknown> | null {
  const email = u.email?.trim().toLowerCase();
  const phone = u.phone ? toE164(u.phone) : undefined;
  const firstName = u.firstName?.trim().toLowerCase();
  const lastName = u.lastName?.trim().toLowerCase();
  const postcode = u.postcode?.replace(/\s+/g, "").toUpperCase();
  const address: Record<string, string> = {};
  if (firstName) address.first_name = firstName;
  if (lastName) address.last_name = lastName;
  if (postcode) {
    address.postal_code = postcode;
    address.country = "GB";
  }
  const out: Record<string, unknown> = {};
  if (email) out.email = email;
  if (phone) out.phone_number = phone;
  if (Object.keys(address).length > 0 && (firstName || lastName)) out.address = address;
  return Object.keys(out).length > 0 ? out : null;
}

/**
 * Record one Google Ads conversion for a lead that the server has saved.
 *
 * The tag respects Google Consent Mode (defaults and updates are set in
 * index.html and CookieManager.tsx). Hashed contact details for enhanced
 * conversions are only attached when the visitor has accepted marketing cookies.
 * `transaction_id` is the quote reference so Google drops accidental repeats.
 */
function reportGoogleAdsLeadConversion(details: {
  leadType: LeadType;
  referenceNumber?: string | null;
  userData?: LeadUserData;
}): void {
  const gtag = (window as unknown as { gtag?: GtagFn }).gtag;
  if (typeof gtag !== "function") return;

  if (details.userData && hasMarketingConsent()) {
    const userData = buildUserData(details.userData);
    if (userData) gtag("set", "user_data", userData);
  }

  gtag("event", "conversion", {
    send_to: GOOGLE_ADS_LEAD_CONVERSION,
    value: 1.0,
    currency: "GBP",
    transaction_id: details.referenceNumber || undefined,
  });
}

/**
 * Push a lead event after a successful 200 from the server.
 *
 * Uses `lead_submitted` so the existing live GTM Custom Event trigger
 * ("Lead submitted") can fire the GA4 generate_lead tag. We cannot
 * edit that GTM container from this environment.
 *
 * It also records the Google Ads conversion directly with gtag, because the
 * live GTM container has no Google Ads conversion tag. If one is ever added to
 * GTM for this same conversion action, remove the gtag call below to avoid
 * double counting.
 *
 * This does not double-count with the older GTM MutationObserver
 * text listener: that listener only matches wording removed from
 * the success UI in PR #3, and that wording must stay out of the built bundle.
 */
export function pushLeadSubmitted(details: {
  leadType: LeadType;
  referenceNumber?: string | null;
  userData?: LeadUserData;
}): void {
  if (typeof window === "undefined") return;
  const dataLayer = ((window as unknown as { dataLayer?: Record<string, unknown>[] }).dataLayer =
    (window as unknown as { dataLayer?: Record<string, unknown>[] }).dataLayer || []);
  dataLayer.push({
    event: LEAD_SUBMITTED_EVENT,
    lead_type: details.leadType,
    reference_number: details.referenceNumber || undefined,
  });
  reportGoogleAdsLeadConversion(details);
}

/** Where each quote form step is reported. Step 1 is covered by `form_start`. */
export const QUOTE_FORM_STEP_NAMES = ["your_business", "your_details", "review"] as const;

/**
 * Send a GA4 event for a quote form step (form_start, form_step_2, form_step_3).
 *
 * It goes through gtag(), which feeds the same dataLayer and Google tag as the other
 * events, so Google Consent Mode decides what is stored or sent: without analytics
 * consent Google only receives consent-aware pings. No personal details are ever
 * included, only the step and which form variant the visitor saw.
 *
 * This is separate from `pushLeadSubmitted`, which still records generate_lead and
 * the Google Ads conversion after a successful submit.
 */
export function trackFormEvent(
  name: "form_start" | `form_step_${number}`,
  params: { step: number; stepName?: string; variant?: string },
): void {
  if (typeof window === "undefined") return;
  const w = window as unknown as { dataLayer?: unknown[]; gtag?: GtagFn };
  w.dataLayer = w.dataLayer || [];
  const gtag: GtagFn =
    typeof w.gtag === "function"
      ? w.gtag
      : function () {
          // Same shape gtag.js expects when it has not loaded yet.
          // eslint-disable-next-line prefer-rest-params
          (w.dataLayer as unknown[]).push(arguments);
        };
  gtag("event", name, {
    form_name: "sme_quote",
    form_step: params.step,
    form_step_name: params.stepName,
    form_variant: params.variant,
  });
}
