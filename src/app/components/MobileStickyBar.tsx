import { useEffect, useState } from "react";
import { Phone, ArrowRight } from "lucide-react";
import { SITE, telHref } from "@/app/config/site";
import { COOKIE_BANNER_EVENT } from "@/app/components/CookieManager";

interface MobileStickyBarProps {
  onGetStarted: () => void;
}

/**
 * Slim "Call / Get a quote" bar pinned to the bottom of the screen on phones.
 * Hidden from tablet width up, and while the cookie banner is open so the two never overlap.
 */
export function MobileStickyBar({ onGetStarted }: MobileStickyBarProps) {
  const [cookieBannerVisible, setCookieBannerVisible] = useState(false);

  useEffect(() => {
    const onBanner = (event: Event) => {
      const detail = (event as CustomEvent<{ visible?: boolean }>).detail;
      setCookieBannerVisible(Boolean(detail?.visible));
    };
    window.addEventListener(COOKIE_BANNER_EVENT, onBanner);
    return () => window.removeEventListener(COOKIE_BANNER_EVENT, onBanner);
  }, []);

  if (cookieBannerVisible) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 sm:hidden border-t border-white/10 bg-brand-navy px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.25)]"
      data-mobile-sticky-bar
    >
      <div className="grid grid-cols-2 gap-2">
        <a
          href={telHref()}
          className="flex items-center justify-center gap-2 rounded-full border-2 border-white/70 px-3 py-2.5 text-sm font-semibold text-white"
        >
          <Phone className="w-4 h-4" aria-hidden />
          Call us
          <span className="sr-only"> on {SITE.phoneDisplay}</span>
        </a>
        <button
          type="button"
          onClick={onGetStarted}
          className="flex items-center justify-center gap-2 rounded-full bg-brand-teal px-3 py-2.5 text-sm font-semibold text-white"
        >
          Get a quote <ArrowRight className="w-4 h-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
