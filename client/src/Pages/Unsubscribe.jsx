import { useEffect, useId, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';

// Unsubscribe. With ?token= (the link in every email) it unsubscribes at once;
// without one, it asks for the address and emails a fresh link.

const Shell = ({ title, children }) => (
  <div className="px-5 md:px-8 pt-12 md:pt-20 pb-24">
    <div className="mx-auto max-w-lg">
      <h1 className="font-display font-extrabold text-4xl md:text-5xl leading-[1.05] tracking-[-0.02em]" style={{ fontStretch: '108%' }}>
        {title}
      </h1>
      {children}
    </div>
  </div>
);

const muted = { color: 'var(--sb-muted)' };

const EmailForm = ({ intro }) => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [message, setMessage] = useState('');
  const inputId = useId();
  const messageId = useId();

  const submit = async (event) => {
    event.preventDefault();
    if (!email) return;
    setStatus('loading');
    try {
      const response = await fetch('/api/newsletter/unsubscribe/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setStatus('success');
        setMessage(data.message || 'If that address is subscribed, an unsubscribe link is on its way.');
      } else {
        setStatus('error');
        setMessage(data.error || 'That didn’t work. Try again in a minute.');
      }
    } catch {
      setStatus('error');
      setMessage('No connection to the server. Check your network and try again.');
    }
  };

  if (status === 'success') {
    return <p role="status" className="sb-block p-5 mt-8 font-bold">{message}</p>;
  }

  return (
    <form onSubmit={submit} className="sb-block p-6 mt-8">
      <p style={muted}>{intro}</p>
      <label htmlFor={inputId} className="block text-sm font-bold mt-4 mb-1.5">Email address</label>
      <input
        id={inputId}
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          if (status === 'error') setStatus('idle');
        }}
        aria-invalid={status === 'error'}
        aria-describedby={status === 'error' ? messageId : undefined}
        disabled={status === 'loading'}
        className="w-full h-11 px-3 rounded-block border-2 bg-base-100 text-base-content"
        style={{ borderColor: 'var(--sb-outline)' }}
      />
      {status === 'error' && (
        <p id={messageId} role="alert" className="mt-2 text-sm font-bold" style={{ color: 'var(--sb-link)' }}>{message}</p>
      )}
      <button
        type="submit"
        disabled={status === 'loading'}
        className="sb-block sb-press sb-action h-11 px-5 mt-5 font-display font-bold disabled:opacity-70 disabled:cursor-wait"
      >
        {status === 'loading' ? 'Sending…' : 'Send me the link'}
      </button>
    </form>
  );
};

const Unsubscribe = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState(token ? 'loading' : 'idle'); // loading | success | invalid | error

  useEffect(() => {
    if (!token) return;
    setStatus('loading');
    fetch(`/api/newsletter/unsubscribe/${encodeURIComponent(token)}`)
      .then((response) => setStatus(response.ok ? 'success' : 'invalid'))
      .catch(() => setStatus('error'));
  }, [token]);

  if (!token) {
    return (
      <Shell title="Unsubscribe">
        <EmailForm intro="Enter the address you subscribed with and I'll email you a one-click unsubscribe link." />
        <p className="mt-6"><Link to="/" className="sb-link font-bold">Back to Spaghetti Bytes</Link></p>
      </Shell>
    );
  }

  if (status === 'loading') {
    return (
      <Shell title="Unsubscribing…">
        <p role="status" className="text-xl mt-5" style={muted}>One moment.</p>
      </Shell>
    );
  }

  if (status === 'success') {
    return (
      <Shell title="You're unsubscribed">
        <p className="text-xl leading-snug mt-5" style={muted}>
          No more emails from Spaghetti Bytes. The posts are still here whenever you want them.
        </p>
        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
          <Link to="/blog" className="sb-link font-bold">Read the blog</Link>
          <Link to="/" className="sb-link font-bold">Home</Link>
        </p>
      </Shell>
    );
  }

  return (
    <Shell title={status === 'invalid' ? 'This link has expired' : 'That didn’t go through'}>
      <p className="text-xl leading-snug mt-5" style={muted}>
        {status === 'invalid'
          ? 'It may have been used already, or copied only in part.'
          : 'The server didn’t answer. Reload the page to try again.'}
      </p>
      <EmailForm intro="Or get a fresh link: enter the address you subscribed with." />
    </Shell>
  );
};

export default Unsubscribe;
