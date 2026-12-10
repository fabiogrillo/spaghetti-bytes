import { useEffect, useState, useCallback } from 'react';

// Remembers how far a reader got into each post (localStorage, this browser
// only). The article page offers to jump back there; post blocks show a notch.

const KEY = 'sb-reading-position';
const MAX_ENTRIES = 50;

const readAll = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};

const writeAll = (all) => {
  // Keep only the most recent entries so the store never grows unbounded
  const entries = Object.entries(all)
    .sort((a, b) => b[1].at - a[1].at)
    .slice(0, MAX_ENTRIES);
  try {
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Storage full or disabled: the feature simply does nothing
  }
};

// Fraction read (0..1) of a post, or null if never opened
export const getReadingPosition = (storyId) => {
  const entry = readAll()[storyId];
  return entry ? entry.fraction : null;
};

// A post counts as "started" when the reader is past the intro but not done
export const isStarted = (fraction) => fraction !== null && fraction > 0.05 && fraction < 0.95;

// Tracks the reader's position in `element` (the article body) for `storyId`
export const useReadingPosition = (storyId, element) => {
  // Where the reader was when this post was opened, read before this visit
  // starts overwriting it. Re-read when moving to another post.
  const [saved, setSaved] = useState(() => (storyId ? getReadingPosition(storyId) : null));
  const [fraction, setFraction] = useState(0);

  useEffect(() => {
    setSaved(storyId ? getReadingPosition(storyId) : null);
    setFraction(0);
  }, [storyId]);

  useEffect(() => {
    if (!storyId || !element) return undefined;

    let frame = null;
    let lastSaved = 0;

    const measure = () => {
      frame = null;
      const { top, height } = element.getBoundingClientRect();
      const scrollable = height - window.innerHeight;
      const value = scrollable > 0 ? Math.min(1, Math.max(0, -top / scrollable)) : 1;
      setFraction(value);

      // Save at most every 2 seconds, and never overwrite a deeper position
      // with "0" just because the page was reopened at the top
      const now = Date.now();
      if (value > 0.02 && now - lastSaved > 2000) {
        lastSaved = now;
        const all = readAll();
        all[storyId] = { fraction: Math.round(value * 1000) / 1000, at: now };
        writeAll(all);
      }
    };

    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(measure);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    measure();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [storyId, element]);

  // Scroll the article back to the saved fraction
  const resume = useCallback(() => {
    if (!element || saved === null) return;
    const { top, height } = element.getBoundingClientRect();
    const scrollable = height - window.innerHeight;
    window.scrollTo({ top: window.scrollY + top + scrollable * saved, behavior: 'smooth' });
  }, [element, saved]);

  return { fraction, saved, resume };
};
