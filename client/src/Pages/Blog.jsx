import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { BiSearch, BiX } from "react-icons/bi";
import SEO from "../Components/SEO";
import PostBlock from "../Components/PostBlock";
import { FAMILIES, postFamily, normalizeTag } from "../utils/topics";
import { numberPosts } from "../utils/format";

// The blog index: every post in the set, grouped by year. Topic and search
// live in the URL (?topic=ai&q=docker), so a filtered view can be shared and
// survives the back button.

const FAMILY_LIST = Object.values(FAMILIES);

const matches = (story, query) => {
  if (!query) return true;
  const needle = query.toLowerCase();
  const tags = story.tags.map(normalizeTag).join(" ");
  return (
    story.title.toLowerCase().includes(needle)
    || (story.summary || "").toLowerCase().includes(needle)
    || tags.includes(normalizeTag(query))
  );
};

const PublishNotice = () => {
  const { state } = useLocation();
  const [visible, setVisible] = useState(state?.success !== undefined);
  if (!visible) return null;
  return (
    <div role="status" className="sb-block sb-block-sm flex items-start justify-between gap-4 px-4 py-3 mb-10">
      <p className="font-bold">
        {state.success ? "Published. It’s live in the set below." : "Error! Task failed successfully. (The post was not published.)"}
      </p>
      <button type="button" onClick={() => setVisible(false)} aria-label="Dismiss" className="shrink-0 p-1">
        <BiX aria-hidden="true" size={20} />
      </button>
    </div>
  );
};

const FilterChip = ({ pressed, onClick, fillClass, children }) => (
  <button
    type="button"
    aria-pressed={pressed}
    onClick={onClick}
    className={`sb-block sb-block-sm sb-press h-10 px-3.5 inline-flex items-center gap-2 text-sm font-bold
      ${pressed ? fillClass : ""}`}
  >
    {children}
  </button>
);

const Blog = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const topic = FAMILIES[searchParams.get("topic")] ? searchParams.get("topic") : "";
  const query = searchParams.get("q") || "";
  const oldestFirst = searchParams.get("sort") === "oldest";

  const [stories, setStories] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [attempt, setAttempt] = useState(0);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    fetch("/api/stories?limit=100")
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => {
        if (cancelled) return;
        setStories(data.stories || []);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const numbers = useMemo(() => numberPosts(stories), [stories]);

  const familyCounts = useMemo(() => {
    const counts = {};
    stories.forEach((s) => {
      const id = postFamily(s.tags).id;
      counts[id] = (counts[id] || 0) + 1;
    });
    return counts;
  }, [stories]);

  const visible = useMemo(() => {
    const list = stories.filter((s) => (!topic || postFamily(s.tags).id === topic) && matches(s, query));
    list.sort((a, b) => (new Date(b.createdAt) - new Date(a.createdAt)) * (oldestFirst ? -1 : 1));
    return list;
  }, [stories, topic, query, oldestFirst]);

  const byYear = useMemo(() => {
    const groups = [];
    visible.forEach((s) => {
      const year = new Date(s.createdAt).getFullYear();
      const last = groups[groups.length - 1];
      if (last && last.year === year) last.posts.push(s);
      else groups.push({ year, posts: [s] });
    });
    return groups;
  }, [visible]);

  const filtered = Boolean(topic || query);

  return (
    <div className="px-5 md:px-8 pt-10 md:pt-14 pb-24">
      <SEO
        title="Blog"
        description="Technical articles about software engineering, system design, machine learning, and practical coding solutions. Deep dives into real-world problems."
      />
      <div className="mx-auto max-w-6xl">
        <PublishNotice />

        <header className="max-w-measure">
          <h1
            className="font-display font-extrabold text-4xl md:text-6xl leading-[1.04] tracking-[-0.02em]"
            style={{ fontStretch: "108%" }}
          >
            Every post in the set
          </h1>
          <p className="text-xl leading-snug mt-5" style={{ color: "var(--sb-muted)" }}>
            Long reads on machine learning, data infrastructure and the job of building software.
            {status === "ready" && (
              <> <span className="tnum">{stories.length}</span> so far, newest first.</>
            )}
          </p>
        </header>

        {/* Controls */}
        <div className="mt-10 flex flex-col lg:flex-row lg:items-end gap-5 lg:gap-8">
          <fieldset>
            <legend className="text-sm font-bold mb-2">Topic</legend>
            <div className="flex flex-wrap gap-3">
              <FilterChip pressed={!topic} onClick={() => updateParam("topic", "")} fillClass="sb-fill-ink">
                All <span className="tnum font-normal">{stories.length}</span>
              </FilterChip>
              {FAMILY_LIST.map((family) => (
                <FilterChip
                  key={family.id}
                  pressed={topic === family.id}
                  onClick={() => updateParam("topic", topic === family.id ? "" : family.id)}
                  fillClass={family.className}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block w-2.5 h-2.5 border-2 ${family.className}`}
                    style={{ background: "var(--sb-block)", borderColor: "var(--sb-outline)" }}
                  />
                  {family.label} <span className="tnum font-normal">{familyCounts[family.id] || 0}</span>
                </FilterChip>
              ))}
            </div>
          </fieldset>

          <div className="flex gap-3 lg:ml-auto">
            <div className="flex-1 lg:w-64">
              <label htmlFor="post-search" className="block text-sm font-bold mb-2">Search</label>
              <div className="relative">
                <BiSearch aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2" size={18} />
                <input
                  id="post-search"
                  type="search"
                  value={query}
                  onChange={(event) => updateParam("q", event.target.value)}
                  placeholder="Title, summary or tag"
                  className="w-full h-10 pl-9 pr-3 rounded-block border-2 bg-base-100 text-base-content
                    placeholder:text-[color:var(--sb-muted)]"
                  style={{ borderColor: "var(--sb-outline)" }}
                />
              </div>
            </div>
            <div>
              <label htmlFor="post-sort" className="block text-sm font-bold mb-2">Order</label>
              <select
                id="post-sort"
                value={oldestFirst ? "oldest" : "newest"}
                onChange={(event) => updateParam("sort", event.target.value === "oldest" ? "oldest" : "")}
                className="h-10 px-2 rounded-block border-2 bg-base-100 text-base-content font-bold text-sm"
                style={{ borderColor: "var(--sb-outline)" }}
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
              </select>
            </div>
          </div>
        </div>

        <p role="status" className="tnum text-sm font-bold mt-6 min-h-[1.25rem]" style={{ color: "var(--sb-muted)" }}>
          {status === "ready" && filtered ? `${visible.length} of ${stories.length} posts` : ""}
        </p>

        {/* The set */}
        {status === "loading" && (
          <div aria-busy="true" className="mt-8">
            <p className="sr-only">Loading posts…</p>
            <div className="grid sm:grid-cols-2 gap-6" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-48 rounded-block bg-base-300" />
              ))}
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="mt-8 max-w-measure">
            <h2 className="font-display text-2xl font-extrabold">The posts didn&rsquo;t load.</h2>
            <p className="mt-2" style={{ color: "var(--sb-muted)" }}>
              The server didn&rsquo;t answer. It&rsquo;s usually back in a few seconds.
            </p>
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className="sb-block sb-press sb-action h-11 px-5 mt-6 font-display font-bold"
            >
              Try again
            </button>
          </div>
        )}

        {status === "ready" && visible.length === 0 && (
          <div className="mt-8 max-w-measure">
            <h2 className="font-display text-2xl font-extrabold">
              {stories.length === 0 ? "No posts yet." : "Nothing in the set matches."}
            </h2>
            {stories.length > 0 && (
              <>
                <p className="mt-2" style={{ color: "var(--sb-muted)" }}>
                  {query ? <>No post mentions &ldquo;{query}&rdquo;{topic && ` under ${FAMILIES[topic].label}`}.</> : "No posts under this topic yet."}
                </p>
                <button
                  type="button"
                  onClick={() => setSearchParams({}, { replace: true })}
                  className="sb-block sb-press h-11 px-5 mt-6 font-display font-bold"
                >
                  Clear filters
                </button>
              </>
            )}
          </div>
        )}

        {status === "ready" && byYear.map(({ year, posts }) => (
          <section key={year} aria-labelledby={`year-${year}`} className="mt-10 md:grid md:grid-cols-[7rem_minmax(0,1fr)] md:gap-8">
            <h2
              id={`year-${year}`}
              className="tnum font-display font-extrabold text-3xl md:text-4xl md:sticky md:top-24 self-start mb-4 md:mb-0"
            >
              {year}
            </h2>
            <ul className="grid sm:grid-cols-2 gap-6">
              {posts.map((story) => (
                <li key={story._id}>
                  <PostBlock story={story} number={numbers[story._id]} showSummary />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
};

export default Blog;
