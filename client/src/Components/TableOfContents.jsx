import { useState, useEffect } from 'react';
import { BiPlus, BiMinus } from 'react-icons/bi';

// Table of contents built from the post's h1-h3.
//
// variant "rail": a sticky column beside the text on wide screens, with the
//   current section marked.
// variant "inline": a collapsible block above the text on narrow screens.
//
// Both variants assign the same ids to the article headings, so rendering
// both (one hidden by CSS) is safe.

const slug = (text, index) =>
  `heading-${index}-${text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '')}`;

const useHeadings = (content) => {
  const [headings, setHeadings] = useState([]);

  useEffect(() => {
    if (!content) return;
    const doc = new DOMParser().parseFromString(content, 'text/html');
    setHeadings(
      Array.from(doc.querySelectorAll('h1, h2, h3'))
        .map((heading, index) => {
          const text = heading.textContent.trim();
          return { id: slug(text, index), text, level: Number(heading.tagName.charAt(1)) };
        })
        .filter((heading) => heading.text)
    );
  }, [content]);

  // Give the rendered headings the same ids, so links and scroll-spy work
  useEffect(() => {
    if (!headings.length) return;
    document.querySelectorAll('.prose h1, .prose h2, .prose h3').forEach((element, index) => {
      if (!headings[index]) return;
      element.id = headings[index].id;
      // Focusable by script, so jumping to a section moves keyboard focus there
      element.setAttribute('tabindex', '-1');
    });
  }, [headings]);

  return headings;
};

const useActiveHeading = (headings, enabled) => {
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    if (!enabled || !headings.length) return undefined;
    let frame = null;
    const measure = () => {
      frame = null;
      let current = '';
      headings.forEach(({ id }) => {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= 120) current = id;
      });
      setActiveId(current);
    };
    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(measure);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    measure();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [headings, enabled]);

  return activeId;
};

const scrollToHeading = (event, id) => {
  const element = document.getElementById(id);
  if (!element) return;
  event.preventDefault();
  const top = element.getBoundingClientRect().top + window.scrollY - 88;
  window.scrollTo({ top, behavior: 'smooth' });
  history.replaceState(null, '', `#${id}`);
  element.focus({ preventScroll: true });
};

const indent = { 1: '', 2: 'pl-3', 3: 'pl-6' };

const HeadingList = ({ headings, activeId, onPick }) => (
  <ol className="space-y-0.5 text-sm">
    {headings.map(({ id, text, level }) => {
      const active = activeId === id;
      return (
        <li key={id} className={indent[level] || ''}>
          <a
            href={`#${id}`}
            onClick={(event) => {
              scrollToHeading(event, id);
              onPick?.();
            }}
            aria-current={active ? 'location' : undefined}
            className={`block py-1.5 leading-snug no-underline hover:underline ${
              active ? 'font-bold' : ''
            }`}
            style={{ color: active ? 'var(--sb-ink)' : 'var(--sb-muted)' }}
          >
            {active && <span aria-hidden="true" className="inline-block w-2 h-2 bg-ink mr-2 align-middle" />}
            {text}
          </a>
        </li>
      );
    })}
  </ol>
);

const TableOfContents = ({ content, variant = 'inline' }) => {
  const headings = useHeadings(content);
  const activeId = useActiveHeading(headings, variant === 'rail');
  const [open, setOpen] = useState(false);

  if (headings.length < 2) return null;

  if (variant === 'rail') {
    return (
      <nav aria-label="Contents" className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">
        <p className="font-display font-extrabold uppercase text-xs tracking-wide mb-3" style={{ fontStretch: '125%' }}>
          Contents
        </p>
        <HeadingList headings={headings} activeId={activeId} />
      </nav>
    );
  }

  return (
    <details
      className="sb-block sb-block-sm mb-10"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="cursor-pointer list-none flex items-center justify-between px-4 py-3 font-display font-bold">
        <span>
          Contents <span className="tnum font-normal" style={{ color: 'var(--sb-muted)' }}>({headings.length})</span>
        </span>
        {open ? <BiMinus aria-hidden="true" size={20} /> : <BiPlus aria-hidden="true" size={20} />}
      </summary>
      <div className="px-4 pb-3 border-t-2" style={{ borderColor: 'var(--sb-outline)' }}>
        <nav aria-label="Contents" className="pt-2">
          <HeadingList headings={headings} activeId="" onPick={() => setOpen(false)} />
        </nav>
      </div>
    </details>
  );
};

export default TableOfContents;
