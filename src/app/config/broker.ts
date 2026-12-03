/**
 * Broker we pass quote enquiries to, as the introducer statements describe it.
 * Source: My Health Pal's own Terms and disclosures page (myhealthpal.co.uk/terms-and-disclosures/).
 * Matt (My Health Pal) must confirm this wording, and it should be checked against the
 * FCA Financial Services Register (register.fca.org.uk) before it goes live.
 */
export const BROKER = {
  tradingName: "My Health Pal",
  legalName: "MIP Group Ltd",
  /** Principal firm that carries the FCA authorisation. */
  principalName: "Clarity Insurance Services Limited",
  principalFrn: "919083",
  fcaRegisterUrl: "https://register.fca.org.uk/",
} as const;

/** Full introducer statement, shown on /sme-quote/ under the form. */
export const BROKER_STATEMENT = `Compare Business Healthcover is a free introducer service. We are not an insurer or a broker and we do not give advice. When you send an enquiry, we pass your details to ${BROKER.tradingName}, a trading style of ${BROKER.legalName}, an appointed representative of ${BROKER.principalName}, which is authorised and regulated by the Financial Conduct Authority (firm reference number ${BROKER.principalFrn}). They will contact you about your enquiry, and any quote or advice comes from them, not from us.`;

/** One-line version for the first screen. */
export const BROKER_SHORT_STATEMENT = `Free introduction to ${BROKER.tradingName} (${BROKER.legalName}), an appointed representative of ${BROKER.principalName}, FCA firm reference number ${BROKER.principalFrn}.`;

/** Hedged insurer wording. Names only, no logos. */
export const INSURER_EXAMPLES = "Aviva, AXA Health, Bupa and Vitality";
