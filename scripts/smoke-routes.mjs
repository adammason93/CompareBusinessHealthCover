/**
 * Route smoke test for a running copy of the site (local `wrangler dev` or a preview URL).
 *
 *   node scripts/smoke-routes.mjs https://localhost:8799
 *
 * Checks that real pages return 200, unknown addresses return a real 404 (not a redirect
 * home), and the blog index is reachable and listed in the sitemap. Makes GET/HEAD requests
 * only and never submits a form.
 */
const base = (process.argv[2] || "https://localhost:8799").replace(/\/+$/, "");
if (/^https:\/\/localhost/.test(base)) process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const cases = [
  // [path, expected status, expected Location (redirects only)]
  ["/", 200],
  ["/blog/", 200],
  ["/sme-quote/", 200],
  ["/for/some-firm/", 200],
  ["/about-us/", 200],
  ["/business-health-insurance/", 200],
  ["/privacy-policy/", 200],
  ["/sitemap/", 200],
  ["/sitemap.xml", 200],
  ["/robots.txt", 200],
  ["/definitely-not-a-page/", 404],
  ["/blog/no-such-post/", 404],
  ["/assets/no-such-file.js", 404],
];

let failed = 0;
for (const [path, want] of cases) {
  const res = await fetch(base + path, { redirect: "manual" });
  const ok = res.status === want;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${String(res.status).padEnd(4)} want ${want}  ${path}${res.headers.get("location") ? "  -> " + res.headers.get("location") : ""}`);
}

const sitemap = await (await fetch(base + "/sitemap.xml")).text();
const hasBlog = /<loc>https:\/\/comparebusinesshealthcover\.co\.uk\/blog\/<\/loc>/.test(sitemap);
console.log(`${hasBlog ? "PASS" : "FAIL"}  sitemap.xml lists /blog/`);
if (!hasBlog) failed++;

const notFound = await fetch(base + "/definitely-not-a-page/");
const noindex = (notFound.headers.get("x-robots-tag") || "").includes("noindex");
console.log(`${noindex ? "PASS" : "FAIL"}  404 response carries X-Robots-Tag: noindex`);
if (!noindex) failed++;

process.exit(failed ? 1 : 0);
