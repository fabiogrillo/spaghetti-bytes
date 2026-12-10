import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { analyticsAllowed, loadAnalytics, CONSENT_EVENT } from '../utils/consent';

// Loads Google Analytics if the reader allowed it, and sends a page view on
// every route change (the app is a single page, so GA can't see them itself).
export const useAnalytics = () => {
  const location = useLocation();

  useEffect(() => {
    const sendPageView = () => {
      if (!analyticsAllowed()) return;
      loadAnalytics();
      window.gtag('event', 'page_view', {
        page_path: location.pathname + location.search,
        page_location: window.location.href,
        page_title: document.title,
      });
    };
    sendPageView();
  }, [location]);

  // Consent given mid-visit: count the page the reader is on
  useEffect(() => {
    const onConsent = () => {
      if (!analyticsAllowed()) return;
      window.gtag('event', 'page_view', {
        page_path: window.location.pathname + window.location.search,
        page_location: window.location.href,
        page_title: document.title,
      });
    };
    window.addEventListener(CONSENT_EVENT, onConsent);
    return () => window.removeEventListener(CONSENT_EVENT, onConsent);
  }, []);

  const trackEvent = (action, category, label, value) => {
    if (!analyticsAllowed() || !window.gtag) return;
    window.gtag('event', action, { event_category: category, event_label: label, value });
  };

  return { trackEvent };
};
