import { Phone, ArrowRight } from "lucide-react";
import { SITE, telHref } from "@/app/config/site";

interface NotFoundPageProps {
  onNavigate: (page: string) => void;
}

const HELPFUL_LINKS: { page: string; label: string }[] = [
  { page: "business-health-insurance", label: "Business health insurance" },
  { page: "small-company-health-insurance", label: "Health insurance for small companies" },
  { page: "sme-health-insurance-cost", label: "What SME health insurance costs" },
  { page: "health-insurance-guide", label: "Health insurance guide" },
  { page: "blog", label: "Guides and articles" },
  { page: "contact-us", label: "Contact us" },
];

/** Shown for any address the site does not have. The Worker also sends a real 404 status for these. */
export function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  const go = (event: React.MouseEvent, page: string) => {
    // Let new-tab and modified clicks behave normally.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    onNavigate(page);
  };

  return (
    <div className="min-h-[70vh] bg-brand-surface" data-page="not-found">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-teal">Error 404</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-brand-navy">We can&rsquo;t find that page</h1>
        <p className="mt-4 text-gray-700 leading-relaxed">
          The address may have been typed wrongly, or the page may have moved. These might help.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <a
            href="/"
            onClick={(e) => go(e, "home")}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-navy px-6 py-3 font-semibold text-white hover:bg-brand-navy-dark"
          >
            Go to the homepage
          </a>
          <button
            type="button"
            onClick={() => onNavigate("sme-quote")}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-teal px-6 py-3 font-semibold text-white hover:bg-brand-teal-hover"
          >
            Get a free quote <ArrowRight className="w-4 h-4" aria-hidden />
          </button>
        </div>

        <h2 className="mt-10 text-lg font-semibold text-gray-900">Popular pages</h2>
        <ul className="mt-3 space-y-2">
          {HELPFUL_LINKS.map((link) => (
            <li key={link.page}>
              <a
                href={`/${link.page}/`}
                onClick={(e) => go(e, link.page)}
                className="text-brand-navy font-medium underline underline-offset-2 hover:text-brand-teal"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-gray-700">
          Prefer to talk? Call{" "}
          <a href={telHref()} className="inline-flex items-center gap-1 font-semibold text-brand-navy underline">
            <Phone className="w-4 h-4" aria-hidden />
            {SITE.phoneDisplay}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
