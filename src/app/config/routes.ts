import { GEO_GUIDES } from "../content/geo-guides.mjs";

/**
 * The page routes this site really serves. The Worker uses this list to choose
 * between "serve the app" (200) and "not found" (404). Keys have no leading or
 * trailing slash; the homepage is "home".
 *
 * Handled separately, because they are looked up by slug rather than listed:
 *   /for/<slug>   personalised outreach pages
 *   /blog/<slug>  blog posts
 *
 * Deliberately not listed: admin-leads and blog-admin. They are only reachable
 * inside the app (as before), not by typing the address.
 *
 * Keep relative imports here: the Worker bundle does not know the "@/" alias.
 */
export const SERVED_ROUTE_KEYS: ReadonlySet<string> = new Set([
  "home",
  "sme-quote",
  "blog",
  "sitemap",
  "disclaimer",
  "privacy-policy",
  "terms-conditions",
  "cookie-policy",
  // Ad landing paths. The app stamps the lead source, then moves to the homepage.
  "chatgpt",
  "chatgpt-ads",
  ...GEO_GUIDES.map((g: { slug: string }) => g.slug),
]);

/** True when the app has a page for this route key (used to show the not-found page otherwise). */
export function isAppRouteKey(key: string): boolean {
  return (
    SERVED_ROUTE_KEYS.has(key) ||
    key === "admin-leads" ||
    key === "blog-admin" ||
    key.startsWith("static/") ||
    /^for\/[a-z0-9][a-z0-9-]{0,79}$/i.test(key) ||
    /^blog\/[^/]+$/.test(key)
  );
}
