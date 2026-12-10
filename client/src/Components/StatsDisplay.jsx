import { useEffect, useState } from 'react';

// Admin counters: posts, goals, newsletter subscribers. Each loads on its own,
// so one failing endpoint doesn't blank the others.

const load = async (url) => {
  const response = await fetch(url, { credentials: 'include' });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

const Tile = ({ label, value, detail, state }) => (
  <div className="sb-block p-5">
    <p className="text-sm font-bold" style={{ color: 'var(--sb-muted)' }}>{label}</p>
    <p className="tnum font-display font-extrabold text-4xl mt-1 min-h-[2.5rem]">
      {state === 'loading' && <span className="sr-only">Loading</span>}
      {state === 'error' ? <span className="text-base font-bold" style={{ color: 'var(--sb-link)' }}>Couldn&rsquo;t load</span> : value}
    </p>
    {detail && state === 'ready' && <p className="tnum text-sm mt-1" style={{ color: 'var(--sb-muted)' }}>{detail}</p>}
  </div>
);

const StatsDisplay = ({ className = '' }) => {
  const [quick, setQuick] = useState({ state: 'loading' });
  const [subs, setSubs] = useState({ state: 'loading' });

  useEffect(() => {
    load('/api/analytics/quick-stats')
      .then((data) => setQuick({ state: 'ready', data }))
      .catch(() => setQuick({ state: 'error' }));
    load('/api/newsletter/stats')
      .then((data) => setSubs({ state: 'ready', data }))
      .catch(() => setSubs({ state: 'error' }));
  }, []);

  return (
    <div className={`grid gap-5 sm:grid-cols-3 ${className}`}>
      <Tile label="Posts" value={quick.data?.stories ?? ''} state={quick.state} />
      <Tile label="Goals" value={quick.data?.goals ?? ''} state={quick.state} />
      <Tile
        label="Newsletter subscribers"
        value={subs.data?.active ?? ''}
        state={subs.state}
        detail={subs.data && `${subs.data.pending} waiting to confirm · ${subs.data.growth?.thisMonth ?? 0} new this month`}
      />
    </div>
  );
};

export default StatsDisplay;
