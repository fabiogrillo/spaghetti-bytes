import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BiRightArrowAlt } from "react-icons/bi";
import SEO from "../Components/SEO";
import PostBlock from "../Components/PostBlock";
import NewsletterWidget from "../Components/NewsletterWidget";
import { numberPosts } from "../utils/format";

// Home: who writes this, the newest pieces of the set, the promise being kept
// (or not) in public, and the way to get the next post.

const OFF_KEYBOARD = [
  { color: "sb-topic-yellow", text: "Musician who codes to the rhythm." },
  { color: "sb-topic-green", text: "Football player: the kind with feet." },
  { color: "sb-topic-blue", text: "Proud owner of Phoebe, a golden retriever who debugs my code with tail wags." },
  { color: "sb-fill-ink", text: "Pasta enthusiast, obviously. Hence the name." },
];

const sectionHeading = "font-display font-extrabold text-2xl md:text-4xl leading-tight tracking-[-0.01em]";

// A goal's steps as a row of small blocks: filled when done
const StepBlocks = ({ steps }) => (
  <ol className="flex flex-wrap gap-1.5" aria-label={`${steps.filter((s) => s.completed).length} of ${steps.length} steps done`}>
    {steps.map((step) => (
      <li
        key={step._id}
        title={`${step.description}${step.completed ? " (done)" : ""}`}
        className="w-5 h-5 rounded-[3px] border-2"
        style={{
          borderColor: "var(--sb-outline)",
          background: step.completed ? "var(--sb-ink)" : "transparent",
        }}
      />
    ))}
  </ol>
);

const Home = () => {
  const [stories, setStories] = useState([]);
  const [storiesStatus, setStoriesStatus] = useState("loading");
  const [goals, setGoals] = useState([]);

  useEffect(() => {
    fetch("/api/stories?limit=100")
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => {
        setStories(data.stories || []);
        setStoriesStatus("ready");
      })
      .catch(() => setStoriesStatus("error"));

    fetch("/api/goals")
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => data && setGoals(data.goals || []))
      .catch(() => {});
  }, []);

  const numbers = useMemo(() => numberPosts(stories), [stories]);
  const latest = useMemo(
    () => [...stories].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3),
    [stories]
  );
  const openGoals = useMemo(
    () => goals.filter((g) => g.steps?.length && g.steps.some((s) => !s.completed)).slice(0, 2),
    [goals]
  );

  return (
    <div className="px-5 md:px-8 pb-24">
      <SEO
        title="Home"
        description="A tech blog about software engineering, machine learning, and system design. Exploring complex problems and sharing practical solutions."
      />

      {/* Intro */}
      <section className="mx-auto max-w-6xl pt-12 md:pt-20 grid gap-10 md:grid-cols-[minmax(0,1fr)_18rem] md:items-center">
        <div>
          <h1
            className="font-display font-extrabold text-[2.6rem] md:text-7xl leading-[1.02] tracking-[-0.025em]"
            style={{ fontStretch: "108%" }}
          >
            I write up the software I build, break and fix.
          </h1>
          <p className="text-xl md:text-2xl leading-snug mt-6 max-w-[34rem]" style={{ color: "var(--sb-muted)" }}>
            I&rsquo;m Fabio, a software engineer with an appetite for data engineering. Long reads on
            machine learning, data infrastructure and the craft, so you can skip the breaking part.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 mt-8">
            <Link to="/blog" className="sb-block sb-press sb-action inline-flex items-center gap-2 h-12 px-6 font-display font-bold no-underline">
              Read the blog <BiRightArrowAlt aria-hidden="true" size={22} />
            </Link>
            <a href="#newsletter" className="sb-link font-bold">Get new posts by email</a>
          </div>
        </div>
        <div className="hidden md:block">
          <img
            src="/logo.png"
            alt="The Spaghetti Bytes mark: a stack of coloured blocks"
            width="288"
            height="288"
            className="w-72 h-72 sb-block"
            style={{ padding: 0 }}
          />
        </div>
      </section>

      {/* Latest posts */}
      <section aria-labelledby="latest-heading" className="mx-auto max-w-6xl mt-20 md:mt-28">
        <div className="flex items-end justify-between gap-4">
          <h2 id="latest-heading" className={sectionHeading}>Latest from the set</h2>
          {stories.length > 3 && (
            <Link to="/blog" className="sb-link font-bold whitespace-nowrap">
              All <span className="tnum">{stories.length}</span> posts
            </Link>
          )}
        </div>

        {storiesStatus === "loading" && (
          <div aria-busy="true" className="grid gap-6 mt-6 lg:grid-cols-2">
            <p className="sr-only">Loading posts…</p>
            <div aria-hidden="true" className="h-72 rounded-block bg-base-300 lg:row-span-2" />
            <div aria-hidden="true" className="h-32 rounded-block bg-base-300" />
            <div aria-hidden="true" className="h-32 rounded-block bg-base-300" />
          </div>
        )}

        {storiesStatus === "error" && (
          <p className="mt-6" style={{ color: "var(--sb-muted)" }}>
            The posts didn&rsquo;t load. <Link to="/blog" className="sb-link font-bold">Try the blog page</Link>.
          </p>
        )}

        {storiesStatus === "ready" && latest.length > 0 && (
          <ul className="grid gap-6 mt-6 lg:grid-cols-2">
            {latest.map((story, index) => (
              <li key={story._id} className={index === 0 ? "lg:row-span-2" : ""}>
                <PostBlock
                  story={story}
                  number={numbers[story._id]}
                  size={index === 0 ? "lg" : "md"}
                  showSummary={index === 0}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Goals in public */}
      {openGoals.length > 0 && (
        <section aria-labelledby="goals-heading" className="mx-auto max-w-6xl mt-20 md:mt-28">
          <h2 id="goals-heading" className={sectionHeading}>Promises, tracked in public</h2>
          <p className="text-lg mt-3 max-w-measure" style={{ color: "var(--sb-muted)" }}>
            What I said I&rsquo;d do, and how it&rsquo;s actually going.
          </p>
          <ul className="grid gap-6 mt-6 md:grid-cols-2">
            {openGoals.map((goal) => {
              const done = goal.steps.filter((s) => s.completed).length;
              return (
                <li key={goal._id} className="sb-block p-5 flex flex-col gap-4">
                  <h3 className="font-display font-bold text-lg leading-tight">{goal.title}</h3>
                  <StepBlocks steps={goal.steps} />
                  <p className="tnum text-sm font-bold">
                    {done} of {goal.steps.length} done
                  </p>
                </li>
              );
            })}
          </ul>
          <Link to="/goals" className="sb-link font-bold inline-block mt-5">See every goal</Link>
        </section>
      )}

      {/* Off the keyboard + newsletter */}
      <section className="mx-auto max-w-6xl mt-20 md:mt-28 grid gap-6 lg:grid-cols-2">
        <div className="sb-block p-6 md:p-8">
          <h2 className="font-display font-extrabold text-xl md:text-2xl">Off the keyboard</h2>
          <ul className="mt-5 space-y-3">
            {OFF_KEYBOARD.map(({ color, text }) => (
              <li key={text} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={`${color} inline-block w-3.5 h-3.5 mt-1.5 border-2 shrink-0`}
                  style={{ background: "var(--sb-block)", borderColor: "var(--sb-outline)" }}
                />
                {text}
              </li>
            ))}
          </ul>
          <p className="mt-6" style={{ color: "var(--sb-muted)" }}>
            This started as a portfolio and turned into a notebook I keep in public.{" "}
            <Link to="/contacts" className="sb-link font-bold">Say hi</Link>.
          </p>
        </div>

        <div id="newsletter" className="sb-block p-6 md:p-8 scroll-mt-24">
          <NewsletterWidget source="homepage" heading="Get the next post by email" />
        </div>
      </section>
    </div>
  );
};

export default Home;
