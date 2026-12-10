import { useId, useState } from 'react';

// Newsletter signup as a block. Double opt-in on the server: a successful
// request only means the confirmation email is on its way, and the copy says
// so. Errors stay next to the field until the reader changes it.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const NewsletterWidget = ({ source = 'article', heading = 'Get the next post by email' }) => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [message, setMessage] = useState('');
  const inputId = useId();
  const messageId = useId();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!EMAIL.test(email)) {
      setStatus('error');
      setMessage('That doesn’t look like an email address. Check for a missing @ or dot.');
      return;
    }

    setStatus('loading');
    setMessage('');
    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          source,
          ...(document.referrer && { referrer: document.referrer }),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setStatus('success');
        setMessage(`Almost done: open the email sent to ${email} and confirm.`);
        setEmail('');
      } else {
        setStatus('error');
        setMessage(data.error || data.message || 'The signup didn’t go through. Try again in a minute.');
      }
    } catch {
      setStatus('error');
      setMessage('No connection to the server. Check your network and try again.');
    }
  };

  return (
    <section aria-labelledby={`${inputId}-heading`}>
      <h2 id={`${inputId}-heading`} className="font-display text-xl font-extrabold">
        {heading}
      </h2>
      <p className="mt-2" style={{ color: 'var(--sb-muted)' }}>
        One email when a new post is out. No spam, unsubscribe in one click.
      </p>

      {status === 'success' ? (
        <p role="status" className="mt-4 font-bold">
          {message}
        </p>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-4">
          <label htmlFor={inputId} className="block text-sm font-bold mb-1.5">
            Email address
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id={inputId}
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (status === 'error') setStatus('idle');
              }}
              placeholder="you@example.com"
              aria-invalid={status === 'error'}
              aria-describedby={status === 'error' ? messageId : undefined}
              disabled={status === 'loading'}
              className="w-full sm:w-auto sm:flex-1 min-w-0 h-11 shrink-0 px-3 rounded-block border-2 bg-base-100 text-base-content
                placeholder:text-[color:var(--sb-muted)]"
              style={{ borderColor: 'var(--sb-outline)' }}
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="sb-block sb-press sb-action h-11 px-5 font-display font-bold
                disabled:opacity-70 disabled:cursor-wait"
            >
              {status === 'loading' ? 'Subscribing…' : 'Subscribe'}
            </button>
          </div>
          {status === 'error' && (
            <p id={messageId} role="alert" className="mt-2 text-sm font-bold" style={{ color: 'var(--sb-link)' }}>
              {message}
            </p>
          )}
        </form>
      )}
    </section>
  );
};

export default NewsletterWidget;
