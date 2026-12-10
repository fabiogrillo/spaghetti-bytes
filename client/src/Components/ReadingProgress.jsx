// A 3px ink line across the top of the viewport: how far into the post you
// are. Status, not action, so it is ink rather than the action red. It scales
// with transform, so it never triggers layout while scrolling.
const ReadingProgress = ({ fraction = 0 }) => (
  <div
    aria-hidden="true"
    className="fixed top-0 left-0 right-0 h-[3px] z-[60] origin-left pointer-events-none"
    style={{ background: 'var(--sb-ink)', transform: `scaleX(${fraction})` }}
  />
);

export default ReadingProgress;
