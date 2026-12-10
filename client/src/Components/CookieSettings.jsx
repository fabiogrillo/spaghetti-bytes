import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BiX } from 'react-icons/bi';
import { getConsent, setConsent } from '../utils/consent';

// Cookie preferences, opened from the footer ("Cookie settings" dispatches
// sb:cookie-settings). A native <dialog>: focus is trapped and Escape closes.
const CookieSettings = () => {
  const dialogRef = useRef(null);
  const [analytics, setAnalytics] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const open = () => {
      setAnalytics(Boolean(getConsent()?.analytics));
      setSaved(false);
      dialogRef.current?.showModal();
    };
    window.addEventListener('sb:cookie-settings', open);
    return () => window.removeEventListener('sb:cookie-settings', open);
  }, []);

  const close = () => dialogRef.current?.close();

  const save = (event) => {
    event.preventDefault();
    setConsent({ analytics });
    setSaved(true);
    setTimeout(close, 700);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cookie-settings-heading"
      className="sb-block p-0 w-[min(28rem,calc(100vw-2rem))] text-base-content backdrop:bg-black/50"
      onClick={(event) => event.target === dialogRef.current && close()}
    >
      <form onSubmit={save} className="p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="cookie-settings-heading" className="font-display font-extrabold text-xl">Cookie settings</h2>
          <button type="button" onClick={close} aria-label="Close" className="p-1 -m-1">
            <BiX aria-hidden="true" size={22} />
          </button>
        </div>

        <fieldset className="mt-5 space-y-5">
          <legend className="sr-only">What this site may store</legend>

          <div className="flex items-start gap-3">
            <input id="cookie-necessary" type="checkbox" checked disabled className="checkbox mt-0.5" />
            <label htmlFor="cookie-necessary">
              <span className="font-bold block">Necessary</span>
              <span className="text-sm" style={{ color: 'var(--sb-muted)' }}>
                Your theme, where you stopped reading, and this choice, kept in your browser. Always on.
              </span>
            </label>
          </div>

          <div className="flex items-start gap-3">
            <input
              id="cookie-analytics"
              type="checkbox"
              checked={analytics}
              onChange={(event) => setAnalytics(event.target.checked)}
              className="checkbox mt-0.5"
            />
            <label htmlFor="cookie-analytics">
              <span className="font-bold block">Analytics</span>
              <span className="text-sm" style={{ color: 'var(--sb-muted)' }}>
                Google Analytics, to see which posts get read. Off unless you turn it on.
              </span>
            </label>
          </div>
        </fieldset>

        <div className="flex items-center gap-4 mt-6">
          <button type="submit" className="sb-block sb-press sb-action h-11 px-5 font-display font-bold">
            Save
          </button>
          <p role="status" className="text-sm font-bold">{saved ? 'Saved.' : ''}</p>
        </div>
        <p className="text-sm mt-5">
          <Link to="/privacy" className="sb-link font-bold" onClick={close}>Privacy policy</Link>
        </p>
      </form>
    </dialog>
  );
};

export default CookieSettings;
