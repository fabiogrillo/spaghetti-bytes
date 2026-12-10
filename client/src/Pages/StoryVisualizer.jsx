import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BiArrowBack } from "react-icons/bi";
import TipTapEditor from "../Components/TipTapEditor";
import ShareButtons from "../Components/ShareButtons";
import ReadingProgress from "../Components/ReadingProgress";
import NewsletterWidget from "../Components/NewsletterWidget";
import SupportNote, { supportEnabled } from "../Components/SupportNote";
import PostBlock from "../Components/PostBlock";
import SEO from "../Components/SEO";
import TableOfContents from "../Components/TableOfContents";
import useCopyCodeButton from "../hooks/useCopyCodeButton";
import { useReadingPosition, isStarted } from "../hooks/useReadingPosition";
import { postFamily, tagFamily, normalizeTag } from "../utils/topics";
import { formatDate, isoDate, numberPosts } from "../utils/format";
import { SITE_URL } from "../utils/site";

// The article page: a still reading column. No entrance animations, no
// floating widgets. The page ends on who wrote it, then the asks, then more
// from the set.

const OBJECT_ID = /^[a-f0-9]{24}$/i;

// Typography of the post body. The stored HTML comes from the TipTap editor.
const PROSE = `sb-article prose prose-lg max-w-measure
  prose-headings:font-display prose-headings:font-extrabold prose-headings:tracking-[-0.01em]
  prose-h1:text-3xl prose-h1:mt-14 prose-h1:mb-4
  prose-h2:text-[1.75rem] prose-h2:leading-tight prose-h2:mt-14 prose-h2:mb-4
  prose-h3:text-xl prose-h3:mt-10 prose-h3:mb-3
  prose-p:leading-[1.7]
  prose-li:leading-[1.65]
  prose-a:font-semibold hover:prose-a:text-[color:var(--sb-link-hover)]
  prose-code:font-mono prose-code:font-normal prose-code:text-[0.875em]
  prose-code:before:content-none prose-code:after:content-none
  prose-code:bg-base-200 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
  prose-pre:text-[0.875rem] prose-pre:leading-relaxed
  prose-hr:border-t-2 prose-hr:my-12`;

// Up to three other posts: shared tags first, then the same topic family,
// then the newest.
const pickRelated = (story, all) => {
  if (!story) return [];
  const own = new Set(story.tags.map(normalizeTag));
  const family = postFamily(story.tags).id;
  return all
    .filter((s) => s._id !== story._id)
    .map((s) => ({
      s,
      shared: s.tags.filter((t) => own.has(normalizeTag(t))).length,
      sameFamily: postFamily(s.tags).id === family ? 1 : 0,
    }))
    .sort((a, b) =>
      b.shared - a.shared
      || b.sameFamily - a.sameFamily
      || new Date(b.s.createdAt) - new Date(a.s.createdAt))
    .slice(0, 3)
    .map(({ s }) => s);
};

const StoryVisualizer = () => {
  const { storyId } = useParams();
  const [story, setStory] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | notfound | error
  const [attempt, setAttempt] = useState(0);
  const [allStories, setAllStories] = useState([]);
  const [bodyElement, setBodyElement] = useState(null);
  const proseRef = useRef(null);

  const { fraction, saved, resume } = useReadingPosition(storyId, status === "ready" ? bodyElement : null);
  useCopyCodeButton(proseRef, story?.content);

  useEffect(() => {
    let cancelled = false;
    window.scrollTo(0, 0);
    setStory(null);

    if (!OBJECT_ID.test(storyId)) {
      setStatus("notfound");
      return undefined;
    }

    setStatus("loading");
    fetch(`/api/stories/${storyId}`)
      .then(async (response) => {
        if (cancelled) return;
        if (response.status === 404) {
          setStatus("notfound");
          return;
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (cancelled) return;
        setStory(data);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [storyId, attempt]);

  // The list (a few KB) numbers the posts and feeds "more from the set"
  useEffect(() => {
    fetch("/api/stories?limit=100")
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => data && setAllStories(data.stories || []))
      .catch(() => {});
  }, []);

  const numbers = useMemo(() => numberPosts(allStories), [allStories]);
  const related = useMemo(() => pickRelated(story, allStories), [story, allStories]);

  if (status === "loading") {
    return (
      <div className="px-5 md:px-8 pt-12 pb-24" aria-busy="true">
        <p className="sr-only" role="status">Loading the post…</p>
        <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
          <div className="lg:col-start-2 max-w-measure space-y-5" aria-hidden="true">
            <div className="h-4 w-48 rounded-block bg-base-300" />
            <div className="h-12 w-full rounded-block bg-base-300" />
            <div className="h-12 w-3/4 rounded-block bg-base-300" />
            <div className="h-6 w-full rounded-block bg-base-200 mt-8" />
            <div className="h-6 w-5/6 rounded-block bg-base-200" />
          </div>
        </div>
      </div>
    );
  }

  if (status === "notfound" || status === "error") {
    const notFound = status === "notfound";
    return (
      <div className="px-5 md:px-8 pt-16 pb-24">
        <div className="mx-auto max-w-measure">
          <h1 className="font-display text-4xl md:text-5xl font-extrabold leading-tight">
            {notFound ? "This piece isn’t in the set." : "This post didn’t load."}
          </h1>
          <p className="text-lg mt-4" style={{ color: "var(--sb-muted)" }}>
            {notFound
              ? "The link may be mistyped, or the post was taken down."
              : "The server didn’t answer. It’s usually back in a few seconds."}
          </p>
          <div className="flex flex-wrap items-center gap-5 mt-8">
            {!notFound && (
              <button
                type="button"
                onClick={() => setAttempt((n) => n + 1)}
                className="sb-block sb-press sb-action h-11 px-5 font-display font-bold"
              >
                Try again
              </button>
            )}
            <Link to="/blog" className="sb-link font-bold">See all posts</Link>
          </div>
        </div>
      </div>
    );
  }

  const family = postFamily(story.tags);
  const readingTime = Math.max(1, Math.ceil(String(story.content || "").split(/\s+/).length / 200));
  const number = numbers[story._id];
  const pageUrl = `${SITE_URL}/visualizer/${story._id}`;
  const crossPosted = [story.sharedOnDevTo && "Dev.to", story.sharedOnHashnode && "Hashnode"].filter(Boolean);

  return (
    <>
      <SEO
        title={story.title}
        description={story.summary}
        url={pageUrl}
        type="article"
        article={{ publishedAt: story.createdAt, tags: story.tags }}
      />
      <ReadingProgress fraction={fraction} />

      <article className="px-5 md:px-8 pt-8 md:pt-12 pb-16">
        <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-x-14">
          {/* Header */}
          <header className="lg:col-start-2 max-w-measure">
            <Link to="/blog" className="sb-link font-bold text-sm inline-flex items-center gap-1.5">
              <BiArrowBack aria-hidden="true" /> All posts
            </Link>

            <p className="tnum text-sm font-bold mt-8 flex flex-wrap items-center gap-x-3 gap-y-2">
              <span
                className={`sb-block sb-block-sm ${family.className} px-2 py-0.5 font-display font-extrabold uppercase text-[0.7rem] tracking-wide`}
                style={{ fontStretch: "125%" }}
              >
                {family.label}
              </span>
              {number && <span>{number}</span>}
              <span>{readingTime} min read</span>
              <time dateTime={isoDate(story.createdAt)}>{formatDate(story.createdAt)}</time>
            </p>

            <h1
              className="font-display font-extrabold text-4xl md:text-6xl leading-[1.04] tracking-[-0.02em] mt-5"
              style={{ fontStretch: "108%" }}
            >
              {story.title}
            </h1>

            {story.summary && (
              <p className="text-xl md:text-2xl leading-snug mt-6" style={{ color: "var(--sb-muted)" }}>
                {story.summary}
              </p>
            )}

            {isStarted(saved) && (
              <button type="button" onClick={resume} className="sb-link font-bold mt-6 text-left">
                Pick up where you left off ({Math.round(saved * 100)}% read)
              </button>
            )}

            <hr className="border-t-2 mt-10 mb-10" style={{ borderColor: "var(--sb-outline)" }} />
          </header>

          {/* Contents: a rail beside the text on wide screens */}
          <aside className="hidden lg:block lg:col-start-1 lg:row-start-2">
            <TableOfContents content={story.content} variant="rail" />
          </aside>

          {/* Body */}
          <div ref={setBodyElement} className="lg:col-start-2 lg:row-start-2 min-w-0">
            <div className="lg:hidden max-w-measure">
              <TableOfContents content={story.content} variant="inline" />
            </div>
            <div ref={proseRef} className={PROSE}>
              <TipTapEditor value={story.content} readOnly={true} />
            </div>
          </div>

          {/* The close: who wrote it, then the asks */}
          <footer className="lg:col-start-2 lg:row-start-3 max-w-measure mt-16 space-y-10">
            {story.tags.length > 0 && (
              <div>
                <h2 className="font-display font-extrabold uppercase text-xs tracking-wide" style={{ fontStretch: "125%" }}>
                  Filed under
                </h2>
                <ul className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-sm">
                  {story.tags.map((tag) => (
                    <li key={tag} className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className={`inline-block w-2.5 h-2.5 border-2 ${tagFamily(tag).className}`}
                        style={{ background: "var(--sb-block)", borderColor: "var(--sb-outline)" }}
                      />
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="sb-block p-5 flex gap-4 items-start">
              <img
                src="/android-chrome-192x192.png"
                alt=""
                width="56"
                height="56"
                className="w-14 h-14 rounded-block border-2 shrink-0"
                style={{ borderColor: "var(--sb-outline)" }}
              />
              <div>
                <p className="font-display font-extrabold text-lg">Written by Fabio Grillo</p>
                <p className="mt-1" style={{ color: "var(--sb-muted)" }}>
                  Software engineer. I write up what I build, break and fix, so you can skip the breaking part.
                </p>
                <p className="mt-2 text-sm flex flex-wrap gap-x-4 gap-y-1">
                  <Link to="/contacts" className="sb-link font-bold">Get in touch</Link>
                  <Link to="/goals" className="sb-link font-bold">What I&rsquo;m working on</Link>
                </p>
                {crossPosted.length > 0 && (
                  <p className="mt-2 text-sm" style={{ color: "var(--sb-muted)" }}>
                    Also published on {crossPosted.join(" and ")}.
                  </p>
                )}
              </div>
            </div>

            <ShareButtons url={pageUrl} title={story.title} />

            <div className={`sb-block grid ${supportEnabled ? "md:grid-cols-2" : ""}`}>
              <div className="p-6">
                <NewsletterWidget source="article" />
              </div>
              {supportEnabled && (
                <div className="p-6 border-t-2 md:border-t-0 md:border-l-2" style={{ borderColor: "var(--sb-outline)" }}>
                  <SupportNote />
                </div>
              )}
            </div>
          </footer>
        </div>

        {/* More from the set: full width, below the reading column */}
        {related.length > 0 && (
          <section aria-labelledby="related-heading" className="mx-auto max-w-6xl mt-20">
            <h2 id="related-heading" className="font-display text-2xl md:text-3xl font-extrabold">
              More from the set
            </h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              {related.map((s) => (
                <li key={s._id}>
                  <PostBlock story={s} number={numbers[s._id]} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </>
  );
};

export default StoryVisualizer;
