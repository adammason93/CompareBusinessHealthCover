import { Phone, ClipboardList, Handshake, Scale } from "lucide-react";
import { SITE, telHref } from "@/app/config/site";
import { BROKER, BROKER_SHORT_STATEMENT, BROKER_STATEMENT, INSURER_EXAMPLES } from "@/app/config/broker";

interface SmeQuotePageProps {
  renderEmbeddedForm: () => JSX.Element;
  onNavigate: (page: string) => void;
}

const steps = [
  {
    icon: ClipboardList,
    title: "Answer four short questions",
    body: "Tell us about your team and the cover you are looking for, and how you would like to be contacted.",
  },
  {
    icon: Handshake,
    title: `We pass your enquiry to ${BROKER.tradingName}`,
    body: `${BROKER.tradingName} is the broker we introduce you to. It acts under the FCA authorisation of ${BROKER.principalName}. They contact you about your enquiry.`,
  },
  {
    icon: Scale,
    title: "The broker talks you through options",
    body: "They can compare group cover from insurers on their panel and explain the differences. You decide, with no obligation.",
  },
];

/**
 * Landing page for paid search traffic: the quote form sits on the first screen
 * and the broker is named in plain words. The form is the shared QuoteForm
 * (via renderEmbeddedForm), so submit and lead tracking behave as on every other page.
 */
export function SmeQuotePage({ renderEmbeddedForm, onNavigate }: SmeQuotePageProps) {
  return (
    <div className="min-h-screen bg-background" data-page="sme-quote">
      <section className="section-hero pt-3 pb-5 sm:py-12">
        <div className="max-w-3xl mx-auto px-3 sm:px-6 lg:px-8">
          <h1 className="text-[1.5rem] leading-tight sm:text-4xl font-extrabold text-white">
            Small business health insurance quotes
          </h1>
          <p className="mt-1.5 sm:mt-3 text-sm sm:text-lg text-white/90">
            For teams of 2 to 250. Answer four short questions to request a free callback from a broker. No obligation.
          </p>
          <a
            href={telHref()}
            className="mt-2.5 mb-3 sm:mt-4 sm:mb-5 inline-flex items-center gap-2 rounded-full border border-white/60 px-4 py-2 text-sm sm:text-base font-semibold text-white hover:bg-white/10"
          >
            <Phone className="w-4 h-4" aria-hidden />
            Prefer to talk? Call {SITE.phoneDisplay}
          </a>

          <div id="quote-form" className="scroll-mt-20 rounded-xl bg-white p-2 sm:p-4 shadow-xl text-gray-900">
            {renderEmbeddedForm()}
          </div>

          <p className="mt-3 text-xs sm:text-sm text-white/85 leading-relaxed">{BROKER_SHORT_STATEMENT}</p>
        </div>
      </section>

      <section className="bg-brand-surface">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">How the free introduction works</h2>
          <ol className="grid gap-4 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="bg-white rounded-2xl shadow-sm p-5">
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-navy text-white font-semibold">
                    {i + 1}
                  </span>
                  <s.icon className="w-5 h-5 text-brand-teal" aria-hidden />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-sm text-gray-700 leading-relaxed">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-5 text-gray-700 leading-relaxed">
          <h2 className="text-2xl font-semibold text-gray-900">About group private medical insurance</h2>
          <p>
            Group private medical insurance (PMI) is cover an employer arranges for its staff, usually from two
            employees. Plans, limits and underwriting vary, and a broker can explain how they work for a team of your
            size.
          </p>
          <p>
            Brokers can compare cover from insurers such as {INSURER_EXAMPLES}. These names are examples only. We do not
            represent these insurers, they have not endorsed this site, and which insurers can quote depends on your
            team and the broker&apos;s panel.
          </p>
          <p>
            Company-paid medical cover is usually a taxable benefit for employees. Ask the broker and your accountant
            how it applies to your business.
          </p>
        </div>
      </section>

      <section className="bg-brand-surface border-t border-gray-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-4 text-sm text-gray-700 leading-relaxed">
          <h2 className="text-lg font-semibold text-gray-900">Who we are and who you will hear from</h2>
          <p>{BROKER_STATEMENT}</p>
          <p>
            You can check Clarity Insurance Services Limited on the{" "}
            <a
              href={BROKER.fcaRegisterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-navy font-medium underline"
            >
              FCA Financial Services Register
            </a>{" "}
            using firm reference number {BROKER.principalFrn}.
          </p>
          <p>
            {SITE.name} is a trading name of MASON &amp; HALL DIGITAL LTD, registered in England and Wales, company
            number 17086378. Registered address: 83, Hall Road Moorgate, Rotherham, South Yorkshire. ICO registration
            number: ZC107389. Read our{" "}
            <button type="button" onClick={() => onNavigate("privacy-policy")} className="text-brand-navy font-medium underline">
              privacy policy
            </button>{" "}
            and{" "}
            <button type="button" onClick={() => onNavigate("disclaimer")} className="text-brand-navy font-medium underline">
              disclaimer
            </button>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
