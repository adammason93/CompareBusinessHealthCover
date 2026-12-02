import { SITE } from './site';
import { getGeoGuide } from '@/app/content/geo-guides.mjs';

export const SEO_CONFIG = {
  siteName: SITE.name,
  siteUrl: SITE.url,
  defaultImage: SITE.defaultImage,
  twitterHandle: SITE.twitterHandle,

  pages: {
    home: {
      title: 'Compare Business Health Insurance UK | Company PMI',
      description:
        'Compare business health insurance for UK companies from 2 employees. Free company health insurance quotes via FCA-regulated brokers. Introducer, not an insurer.',
      keywords:
        'compare business health insurance, company health insurance, business health insurance UK, SME business insurance, company health insurance plans',
    },

    'health-insurance-guide': {
      title: 'Company Health Insurance Guide UK | SME Group PMI',
      description:
        'Plain-English company health insurance guide for UK employers: plans, tax, underwriting, and health insurance for company employees. Information, not personal advice.',
      keywords:
        'company health insurance guide, SME health insurance guide, group PMI explained UK, health insurance for company employees',
    },

    'business-health-insurance': {
      title: 'Business Health Insurance UK | Company Medical Cover',
      description:
        'What business health insurance covers and who qualifies. Compare company health insurance plans for UK employees. Free SME quotes via FCA-regulated brokers.',
      keywords:
        'business health insurance UK, company health insurance, company health insurance plans, group PMI, health insurance for company employees',
    },

    'family-health-insurance': {
      title: 'Group & Family Business Health Options',
      description:
        'Health cover options for business owners extending benefits to directors and families. Compare plans suited to small UK businesses.',
      keywords: 'director health insurance, business owner medical cover, SME family health benefits',
    },

    'self-employed-health-insurance': {
      title: 'Health Insurance for Self-Employed & Sole Traders',
      description:
        'Health insurance for self-employed professionals and sole traders in the UK. Flexible business-friendly plans with tax considerations.',
      keywords: 'self employed health insurance UK, sole trader medical insurance, freelancer health cover',
    },

    'senior-health-insurance': {
      title: 'Health Cover for Mature Employees',
      description:
        'Business health insurance options for teams including mature employees. Compare SME plans with flexible age criteria.',
      keywords: 'employee health insurance over 50, mature workforce medical cover UK',
    },

    'international-health-insurance': {
      title: 'International Business Health Insurance',
      description:
        'Global health insurance for UK businesses with international staff or overseas operations. Worldwide medical cover for your team.',
      keywords: 'international business health insurance, expat employee medical cover UK',
    },

    'corporate-health-insurance': {
      title: 'Corporate Health Insurance UK',
      description:
        'Enterprise health insurance for larger UK businesses. Comprehensive employee medical benefits to attract and retain talent.',
      keywords: 'corporate health insurance UK, large company medical benefits, enterprise employee health cover',
    },

    'small-company-health-insurance': {
      title: 'Small Company Health Insurance UK | From 2 Employees',
      description:
        'Company health insurance plans for UK small businesses and SMEs. Compare group PMI for employees from 2 staff — free broker introduction, no obligation.',
      keywords:
        'small company health insurance, company health insurance plans, SME business insurance, health insurance for company employees, group PMI from 2 employees',
    },

    'insurance-types': {
      title: 'What Does Business Health Insurance Cover?',
      description:
        'What UK group PMI typically covers and excludes: inpatient, outpatient, cancer, mental health, hospital lists and optional extras. Wording on the quote is the authority.',
      keywords: 'what does business health insurance cover, types of group PMI UK, SME medical cover inclusions',
    },

    'about-us': {
      title: `About ${SITE.name}`,
      description: `${SITE.name} is an introducer for UK SME group health insurance, operated by MASON & HALL DIGITAL LTD. FCA-regulated broker partners arrange policies. We are not an insurer.`,
      keywords: 'about compare business health cover, UK SME insurance comparison, business health insurance brokers',
    },

    'contact-us': {
      title: 'Contact Us',
      description: `Get in touch with ${SITE.name}. Our team helps UK businesses find the right employee health insurance. Call us or fill out our contact form.`,
      keywords: 'contact business health insurance, SME health cover enquiries UK',
    },

    'privacy-policy': {
      title: 'Privacy Policy',
      description: 'Our commitment to protecting your personal data. Read our GDPR-compliant privacy policy.',
      keywords: 'privacy policy, GDPR compliance, data protection UK',
      noindex: true,
    },

    // Paid search landing page: kept out of search results so it does not compete with the homepage.
    'sme-quote': {
      title: 'Small Business Health Insurance Quotes | Free Broker Callback',
      description:
        'Request small business health insurance quotes for teams of 2 to 250. Free introduction to an FCA-regulated broker. We are an introducer, not an insurer.',
      keywords: '',
      noindex: true,
    },

    'terms-conditions': {
      title: 'Terms & Conditions',
      description: `Terms and conditions for using ${SITE.name}. Read our service terms, disclaimers, and legal information.`,
      keywords: 'terms and conditions, service terms, legal disclaimer UK',
      noindex: true,
    },

    'terms-and-conditions': {
      title: 'Terms & Conditions',
      description: `Terms and conditions for using ${SITE.name}. Read our service terms, disclaimers, and legal information.`,
      keywords: 'terms and conditions, service terms, legal disclaimer UK',
      noindex: true,
    },

    'cookie-policy': {
      title: 'Cookie Policy',
      description: `Learn how ${SITE.name} uses cookies. Manage your cookie preferences anytime.`,
      keywords: 'cookie policy UK, cookie consent, website cookies',
      noindex: true,
    },

    disclaimer: {
      title: 'Disclaimer',
      description:
        'Important disclaimer about our business health insurance comparison services. We connect you with FCA-regulated brokers.',
      keywords: 'insurance disclaimer, FCA compliance, broker services disclaimer',
      noindex: true,
    },

    sitemap: {
      title: 'Sitemap',
      description: `Complete sitemap of ${SITE.name}. Browse all business health insurance guides and resources.`,
      keywords: 'site map, SME health insurance pages UK',
    },

    blog: {
      title: `Business Health Insurance Blog | ${SITE.name}`,
      description:
        'Guides and updates on business health insurance for UK SMEs — employee cover, costs, tax benefits, and choosing the right plan for your team.',
      keywords:
        'business health insurance blog, SME medical cover guides UK, employee health benefits articles',
    },

    'blog-admin': {
      title: 'Blog Admin',
      description: 'Manage blog posts for Compare Business Healthcover.',
      keywords: '',
      noindex: true,
    },
  },
};

export function getSEOConfig(page: string) {
  // Personalised outreach pages are only for the firm we emailed: keep them out of search.
  if (page.startsWith('for/')) {
    return {
      title: `Health cover options for your business | ${SITE.name}`,
      description:
        'A short overview of group private medical insurance and how our free introduction to an FCA-regulated broker works.',
      keywords: '',
      noindex: true,
    };
  }
  if (page.startsWith('blog/') && page !== 'blog') {
    return SEO_CONFIG.pages.blog;
  }
  const fromConfig = SEO_CONFIG.pages[page as keyof typeof SEO_CONFIG.pages];
  if (fromConfig) return fromConfig;
  const guide = getGeoGuide(page === 'home' ? 'home' : page);
  if (guide) {
    return {
      title: guide.title,
      description: guide.description,
      keywords: guide.keywords,
    };
  }
  return SEO_CONFIG.pages.home;
}
