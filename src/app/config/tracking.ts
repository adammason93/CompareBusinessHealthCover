import { hasMarketingConsent } from "@/app/config/analytics";

/** Lead attribution for paid/partner/AI-referral traffic (stored for the session). */

const STORAGE_KEY = "cbhc_lead_attribution";

export type LeadAttribution = {
  source: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  landingPath?: string;
  landingUrl?: string;
  referrer?: string;
  /** Google Ads click IDs from auto-tagging (gclid, or gbraid / wbraid for iOS app traffic). */
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  capturedAt: string;
};

/** Vanity paths used in ads → Source column value in Lead Management. */
const PATH_SOURCE_MAP: Record<string, string> = {
  chatgpt: "ChatGPT",
  "chatgpt-ads": "ChatGPT",
};

function routeKeyFromPathname(pathname: string): string {
  return pathname.replace(/^\//, "").replace(/^index\.html$/i, "").replace(/\/+$/, "");
}

const CLICK_ID_PATTERN = /^[A-Za-z0-9_-]{10,200}$/;

function readClickId(params: URLSearchParams, key: "gclid" | "gbraid" | "wbraid"): string | undefined {
  const value = (params.get(key) || "").trim();
  return CLICK_ID_PATTERN.test(value) ? value : undefined;
}

export function saveLeadAttribution(attr: LeadAttribution): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(attr));
  } catch {
    /* ignore */
  }
}

export function getLeadAttribution(): LeadAttribution | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LeadAttribution;
  } catch {
    return null;
  }
}

function sourceFromHint(hint: string): string | undefined {
  const h = hint.toLowerCase();
  if (!h) return undefined;
  if (h.includes("chatgpt") || h.includes("openai") || h === "gpt") return "ChatGPT";
  if (h.includes("grok") || h.includes("x.ai") || h.includes("xai")) return "Grok";
  if (h.includes("perplexity")) return "Perplexity";
  if (h.includes("claude") || h.includes("anthropic")) return "Claude";
  if (h.includes("gemini") || h.includes("bard")) return "Gemini";
  if (h.includes("google")) return "Organic";
  if (h.includes("bing") || h.includes("yahoo") || h.includes("duckduckgo")) return "Organic";
  if (h.includes("facebook") || h.includes("instagram") || h.includes("linkedin") || h.includes("twitter") || h.includes("t.co")) {
    return "Social";
  }
  return undefined;
}

function sourceFromReferrer(referrer: string): string | undefined {
  if (!referrer) return undefined;
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    return sourceFromHint(host);
  } catch {
    return sourceFromHint(referrer);
  }
}

/**
 * Capture tracking from the current URL on first landing.
 * Supports vanity paths, UTMs, src=, and document.referrer (ChatGPT/Grok/etc).
 */
export function captureLeadAttributionFromLocation(
  pathname = window.location.pathname,
  search = window.location.search,
  referrer = document.referrer,
): LeadAttribution | null {
  const path = routeKeyFromPathname(pathname).toLowerCase();
  const params = new URLSearchParams(search);

  // A personalised outreach page (/for/<slug>) always wins: the visitor came from our email.
  const outreachSlug = /^for\/([a-z0-9][a-z0-9-]{0,79})$/.exec(path)?.[1];
  const clickIds = {
    gclid: readClickId(params, "gclid"),
    gbraid: readClickId(params, "gbraid"),
    wbraid: readClickId(params, "wbraid"),
  };
  const hasClickId = Boolean(clickIds.gclid || clickIds.gbraid || clickIds.wbraid);
  const existing = getLeadAttribution();
  if (existing && !(outreachSlug && existing.source !== "outreach-page")) {
    // A later ad click in the same session replaces the older click ID.
    if (hasClickId && existing.gclid !== clickIds.gclid) {
      const updated = { ...existing, ...clickIds };
      saveLeadAttribution(updated);
      return updated;
    }
    return existing;
  }

  const utmSource = (params.get("utm_source") || "").trim();
  const utmMedium = (params.get("utm_medium") || "").trim();
  const utmCampaign = (params.get("utm_campaign") || "").trim();
  const utmContent = (params.get("utm_content") || "").trim().slice(0, 80);
  const srcParam = (params.get("src") || params.get("source") || "").trim();

  let source: string | undefined = outreachSlug ? "outreach-page" : PATH_SOURCE_MAP[path];
  if (!source && utmMedium.toLowerCase() === "outreach") source = "Email outreach";
  if (!source) source = sourceFromHint(utmSource || srcParam);
  if (!source && (utmMedium.toLowerCase() === "cpc" || hasClickId)) source = "PPC";
  if (!source) source = sourceFromReferrer(referrer);
  if (!source) source = referrer ? "Organic" : "Direct";

  const attr: LeadAttribution = {
    source,
    utmSource: utmSource || undefined,
    utmMedium: utmMedium || undefined,
    utmCampaign: utmCampaign || undefined,
    utmContent: utmContent || outreachSlug || undefined,
    landingPath: path || "/",
    landingUrl: `${pathname}${search}`.slice(0, 500),
    referrer: referrer ? referrer.slice(0, 500) : undefined,
    ...clickIds,
    capturedAt: new Date().toISOString(),
  };
  saveLeadAttribution(attr);
  return attr;
}

/** Fields to merge into form / contact payloads. */
export function leadAttributionPayload(): {
  source?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  landingPath?: string;
  landingUrl?: string;
  referrer?: string;
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  adConsent?: boolean;
} {
  const attr = getLeadAttribution();
  if (!attr) return {};
  // Click IDs are only sent with the lead when the visitor has accepted marketing
  // cookies, so they can later be used for Google Ads offline conversion upload.
  const adConsent = hasMarketingConsent();
  return {
    source: attr.source,
    utmSource: attr.utmSource,
    utmMedium: attr.utmMedium,
    utmCampaign: attr.utmCampaign,
    utmContent: attr.utmContent,
    landingPath: attr.landingPath,
    landingUrl: attr.landingUrl,
    referrer: attr.referrer,
    ...(adConsent ? { gclid: attr.gclid, gbraid: attr.gbraid, wbraid: attr.wbraid } : {}),
    adConsent,
  };
}
