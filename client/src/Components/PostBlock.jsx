import { Link } from 'react-router-dom';
import { postFamily } from '../utils/topics';
import { formatDate, isoDate } from '../utils/format';
import { getReadingPosition, isStarted } from '../hooks/useReadingPosition';

// A post as a block in the set: topic fill, family label, title, and the
// fixed spec label (number, minutes, date). The whole block is a real link,
// so cmd-click, middle-click and "copy link" work.
//
// size: "md" (grids) or "lg" (the newest post on the home page)
const PostBlock = ({ story, number, size = 'md', showSummary = false, headingLevel = 3 }) => {
  const family = postFamily(story.tags);
  const fraction = getReadingPosition(story._id);
  const started = isStarted(fraction);
  const Heading = `h${headingLevel}`;

  return (
    <Link
      to={`/visualizer/${story._id}`}
      className={`sb-block sb-press ${family.className} relative flex flex-col h-full no-underline
        focus-visible:outline-offset-4 ${size === 'lg' ? 'p-6 md:p-8' : 'p-5'}`}
    >
      <span
        className="font-display font-extrabold uppercase text-[0.7rem] leading-tight tracking-wide"
        style={{ fontStretch: '125%' }}
      >
        {family.label}
      </span>

      <Heading
        className={`font-display font-bold leading-tight mt-5 ${size === 'lg' ? 'text-2xl md:text-4xl' : 'text-lg'}`}
        style={{ fontStretch: '108%' }}
      >
        {story.title}
      </Heading>

      {showSummary && story.summary && (
        <p className={`mt-3 ${size === 'lg' ? 'text-base md:text-lg' : 'text-sm'} line-clamp-3`}>
          {story.summary}
        </p>
      )}

      <p className="tnum text-xs font-bold mt-auto pt-5 flex flex-wrap gap-x-2">
        {number && <span>{number}</span>}
        <span>{story.readingTime || 1} min</span>
        <time dateTime={isoDate(story.createdAt)}>{formatDate(story.createdAt)}</time>
        {started && <span>{Math.round(fraction * 100)}% read</span>}
      </p>

      {/* Where you stopped: a notch on the block's edge at the depth reached */}
      {started && (
        <span
          className="absolute -right-[2px] w-3 h-[3px] bg-ink"
          style={{ top: `${Math.round(10 + fraction * 80)}%` }}
          aria-hidden="true"
        />
      )}
    </Link>
  );
};

export default PostBlock;
