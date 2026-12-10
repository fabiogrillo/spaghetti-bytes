import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getConsent, setConsent, CONSENT_EVENT } from '../utils/consent';

// First-visit consent. Both answers carry the same weight, and nothing beyond
// strictly necessary storage runs until one is given.
const CookieBanner = () => {
  const [show, setShow] = useState(() => !getConsent());

  useEffect(() => {
    const onConsent = () => setShow(!getConsent());
    window.addEventListener(CONSENT_EVENT, onConsent);
    return () => window.removeEventListener(CONSENT_EVENT, onConsent);
  }, []);

  if (!show) return null;

  const choice = 'sb-block sb-block-sm sb-press h-10 px-4 font-display font-bold text-sm';

  return (
    <section
      aria-labelledby="cookie-banner-heading"
      className="fixed z-[70] bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm sb-block p-5"
    >
      <h2 id="cookie-banner-heading" className="font-display font-extrabold text-lg">
        Cookies? Only if you say so.
      </h2>
      <p className="text-sm mt-2">
        I&rsquo;d like to use Google Analytics to see which posts get read. It doesn&rsquo;t load
        unless you allow it. <Link to="/privacy" className="sb-link font-bold">Privacy policy</Link>
      </p>
      <div className="flex flex-wrap gap-3 mt-4">
        <button type="button" className={choice} onClick={() => setConsent({ analytics: true })}>
          Allow analytics
        </button>
        <button type="button" className={choice} onClick={() => setConsent({ analytics: false })}>
          No, thanks
        </button>
      </div>
    </section>
  );
};

export default CookieBanner;
