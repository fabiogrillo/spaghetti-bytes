// The mark (the isometric block stack) and the wordmark. The mark is the
// binding brand asset; everything else in the system is drawn from it.
const Logo = ({ size = 'normal', tagline = false }) => {
  const mark = size === 'large' ? 'w-16 h-16' : 'w-11 h-11';
  const word = size === 'large' ? 'text-3xl' : 'text-xl';
  return (
    <span className="inline-flex items-center gap-3">
      <img
        src="/android-chrome-192x192.png"
        alt=""
        width="48"
        height="48"
        className={`${mark} rounded-block border-2 shrink-0`}
        style={{ borderColor: 'var(--sb-outline)' }}
      />
      <span className="flex flex-col">
        <span className={`font-display font-extrabold leading-none ${word}`} style={{ fontStretch: '112%' }}>
          Spaghetti Bytes
        </span>
        {tagline && (
          <span className="text-xs mt-1" style={{ color: 'var(--sb-muted)' }}>
            Untangling code, one byte at a time
          </span>
        )}
      </span>
    </span>
  );
};

export default Logo;
