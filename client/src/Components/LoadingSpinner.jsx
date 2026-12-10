// Waiting indicator: three blocks filling in turn (still under reduced motion).
const LoadingSpinner = ({ message = 'Loading…' }) => (
  <div role="status" className="flex flex-col items-center justify-center p-8 gap-4">
    <span aria-hidden="true" className="flex gap-1.5">
      {['sb-topic-yellow', 'sb-topic-blue', 'sb-topic-green'].map((fill, i) => (
        <span
          key={fill}
          className={`${fill} sb-loading-block w-4 h-4 rounded-[3px] border-2`}
          style={{ borderColor: 'var(--sb-outline)', animationDelay: `${i * 160}ms` }}
        />
      ))}
    </span>
    {message && <p className="font-bold" style={{ color: 'var(--sb-muted)' }}>{message}</p>}
  </div>
);

export default LoadingSpinner;
