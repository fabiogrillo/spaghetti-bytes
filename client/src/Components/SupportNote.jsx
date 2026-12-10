import { BiCoffee } from 'react-icons/bi';

// The one place that asks for support: a plain line at the end of a post (and
// in the footer), never a floating button. PayPal lets the reader pick the
// amount. Renders nothing when no PayPal username is configured.
const PAYPAL_USERNAME = import.meta.env.VITE_PAYPAL_USERNAME;

// Lets layouts drop the slot entirely when there is nothing to show
export const supportEnabled = Boolean(PAYPAL_USERNAME);

const SupportNote = ({ compact = false }) => {
  if (!PAYPAL_USERNAME) return null;
  const href = `https://www.paypal.com/paypalme/${encodeURIComponent(PAYPAL_USERNAME)}`;

  if (compact) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="sb-link inline-flex items-center gap-1.5">
        <BiCoffee aria-hidden="true" /> Buy me a coffee
      </a>
    );
  }

  return (
    <section aria-labelledby="support-heading">
      <h2 id="support-heading" className="font-display text-xl font-extrabold">
        Saved you an afternoon?
      </h2>
      <p className="mt-2" style={{ color: 'var(--sb-muted)' }}>
        This blog has no ads and no paywall. If a post helped, a coffee keeps the next one coming.
      </p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="sb-block sb-press inline-flex items-center gap-2 h-11 px-5 mt-4 font-display font-bold no-underline"
      >
        <BiCoffee aria-hidden="true" size={20} /> Buy me a coffee
        <span className="sr-only">(opens PayPal in a new tab)</span>
      </a>
    </section>
  );
};

export default SupportNote;
