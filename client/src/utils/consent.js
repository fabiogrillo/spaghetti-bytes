// Cookie consent and Google Analytics.
//
// Google Analytics is not in index.html: its script is injected only after the
// reader allows analytics (or on load, if they allowed it on a past visit).
// Declining, or withdrawing later, stops all further collection.

export const GA_MEASUREMENT_ID = 'G-DQTSBB55KE';
const KEY = 'cookieConsent';
export const CONSENT_EVENT = 'sb:consent';

export const getConsent = () => {
  try {
    const value = JSON.parse(localStorage.getItem(KEY));
    return value && typeof value === 'object' ? value : null;
  } catch {
    return null;
  }
};

export const analyticsAllowed = () => Boolean(getConsent()?.analytics);

let loaded = false;

export const loadAnalytics = () => {
  if (typeof window === 'undefined') return;
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
  if (loaded) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); }; // eslint-disable-line prefer-rest-params
  window.gtag('js', new Date());
  // Page views are sent by useAnalytics on every route change
  window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);
};

export const setConsent = ({ analytics }) => {
  localStorage.setItem(KEY, JSON.stringify({
    necessary: true,
    analytics: Boolean(analytics),
    timestamp: new Date().toISOString(),
  }));
  if (analytics) loadAnalytics();
  else window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
  window.dispatchEvent(new Event(CONSENT_EVENT));
};
