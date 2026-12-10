import { useEffect, useMemo, useState } from "react";
import { BiCheck } from "react-icons/bi";
import SEO from "../Components/SEO";
import { formatDate, isoDate } from "../utils/format";

// Goals as towers: one brick per step, laid from the bottom. Laid bricks are
// solid, the ones still to lay are outlines. Nothing is hidden, including the
// towers that stopped growing. The towers are the summary; the list below is
// the full, readable record (each tower links to its entry).

const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

const STATUS = {
  building: { label: "Under construction", brick: "sb-topic-yellow" },
  done: { label: "Finished", brick: "sb-topic-green" },
  stalled: { label: "Stalled", brick: "sb-brick-stalled" },
};

const goalStatus = (goal) => {
  const total = goal.steps.length;
  const laid = goal.steps.filter((s) => s.completed).length;
  if (total > 0 && laid === total) return "done";
  return Date.now() - new Date(goal.createdAt) < YEAR_MS ? "building" : "stalled";
};

const ORDER = { building: 0, done: 1, stalled: 2 };

const Tower = ({ goal, status }) => {
  const laid = goal.steps.filter((s) => s.completed).length;
  return (
    <a
      href={`#goal-${goal._id}`}
      className="group flex flex-col items-stretch h-full no-underline"
      aria-label={`${goal.title}: ${laid} of ${goal.steps.length} steps done. ${STATUS[status].label}.`}
    >
      {/* Bricks, bottom up. The lot grows to the row's tallest tower and the
          labels below have a fixed height, so a row shares one ground line. */}
      <div className="flex-1 flex flex-col-reverse gap-1 px-2" aria-hidden="true">
        {goal.steps.map((step) => (
          <span
            key={step._id}
            className={`block h-5 rounded-[3px] border-2 ${
              step.completed ? `${STATUS[status].brick} shadow-block-sm` : "border-dashed"
            }`}
            style={{
              borderColor: "var(--sb-outline)",
              background: step.completed ? "var(--sb-block)" : "transparent",
              opacity: step.completed ? 1 : 0.55,
            }}
          />
        ))}
      </div>
      <span className="block h-[3px] mt-1" style={{ background: "var(--sb-ink)" }} aria-hidden="true" />
      <span className="tnum block text-sm font-bold mt-2 text-center">
        {laid}/{goal.steps.length}
      </span>
      <span className="block text-xs text-center leading-snug mt-1 h-[2.1rem] line-clamp-2 group-hover:underline underline-offset-2">
        {goal.title}
      </span>
    </a>
  );
};

const GoalEntry = ({ goal, status }) => {
  const laid = goal.steps.filter((s) => s.completed).length;
  return (
    <article id={`goal-${goal._id}`} className="sb-block p-6 scroll-mt-24">
      <p className="text-sm font-bold flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          className={`sb-block-sm ${STATUS[status].brick} px-2 py-0.5 border-2 rounded-block font-display font-extrabold uppercase text-[0.7rem] tracking-wide`}
          style={{ background: "var(--sb-block)", borderColor: "var(--sb-outline)", fontStretch: "125%" }}
        >
          {STATUS[status].label}
        </span>
        <span className="tnum">{laid} of {goal.steps.length} steps</span>
        <span className="tnum" style={{ color: "var(--sb-muted)" }}>
          Started <time dateTime={isoDate(goal.createdAt)}>{formatDate(goal.createdAt)}</time>
        </span>
      </p>
      <h3 className="font-display font-extrabold text-xl md:text-2xl leading-tight mt-4">{goal.title}</h3>
      {goal.description && (
        <p className="mt-2 max-w-measure" style={{ color: "var(--sb-muted)" }}>{goal.description}</p>
      )}
      <ol className="mt-5 grid gap-x-8 gap-y-2 sm:grid-cols-2">
        {goal.steps.map((step) => (
          <li key={step._id} className="flex items-start gap-2.5">
            <span
              className="mt-0.5 w-5 h-5 shrink-0 inline-flex items-center justify-center rounded-[3px] border-2 text-base-100"
              style={{
                borderColor: "var(--sb-outline)",
                background: step.completed ? "var(--sb-ink)" : "transparent",
              }}
              aria-hidden="true"
            >
              {step.completed && <BiCheck size={16} />}
            </span>
            <span>
              {step.description}
              <span className="sr-only">{step.completed ? " (done)" : " (not done yet)"}</span>
            </span>
          </li>
        ))}
      </ol>
    </article>
  );
};

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    fetch("/api/goals?limit=100")
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => {
        if (cancelled) return;
        setGoals((data.goals || []).filter((g) => Array.isArray(g.steps)));
        setStatus("ready");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const sorted = useMemo(
    () => goals
      .map((goal) => ({ goal, status: goalStatus(goal) }))
      .sort((a, b) => ORDER[a.status] - ORDER[b.status] || new Date(b.goal.createdAt) - new Date(a.goal.createdAt)),
    [goals]
  );

  const totals = useMemo(() => {
    const steps = goals.flatMap((g) => g.steps);
    return { laid: steps.filter((s) => s.completed).length, all: steps.length };
  }, [goals]);

  return (
    <div className="px-5 md:px-8 pt-10 md:pt-14 pb-24">
      <SEO
        title="Goals"
        description="Public goals, tracked one step at a time: what I said I'd build or learn, and how it's actually going."
      />
      <div className="mx-auto max-w-6xl">
        <header className="max-w-measure">
          <h1
            className="font-display font-extrabold text-4xl md:text-6xl leading-[1.04] tracking-[-0.02em]"
            style={{ fontStretch: "108%" }}
          >
            Goals, built in public
          </h1>
          <p className="text-xl leading-snug mt-5" style={{ color: "var(--sb-muted)" }}>
            Things I said I&rsquo;d do, stacked one step at a time. Solid blocks are done, outlines
            are still to build. Including the towers I stopped building.
          </p>
          {status === "ready" && totals.all > 0 && (
            <p className="tnum font-bold mt-5">
              {totals.laid} of {totals.all} blocks laid across {goals.length} goals.
            </p>
          )}
        </header>

        {status === "loading" && (
          <div aria-busy="true" className="mt-12">
            <p className="sr-only">Loading goals…</p>
            <div aria-hidden="true" className="h-72 rounded-block bg-base-300" />
          </div>
        )}

        {status === "error" && (
          <div className="mt-12 max-w-measure">
            <h2 className="font-display text-2xl font-extrabold">The goals didn&rsquo;t load.</h2>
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

        {status === "ready" && goals.length === 0 && (
          <p className="mt-12 text-lg" style={{ color: "var(--sb-muted)" }}>
            No goals on the board yet. Which is, admittedly, the easiest way to hit all of them.
          </p>
        )}

        {status === "ready" && goals.length > 0 && (
          <>
            {/* The site: every tower on one ground line */}
            <section aria-labelledby="towers-heading" className="mt-12">
              <h2 id="towers-heading" className="sr-only">All goals at a glance</h2>
              <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-10">
                {sorted.map(({ goal, status: s }) => (
                  <li key={goal._id}>
                    <Tower goal={goal} status={s} />
                  </li>
                ))}
              </ul>
              <ul className="flex flex-wrap gap-x-6 gap-y-2 mt-10 text-sm" aria-label="Legend">
                {Object.entries(STATUS).map(([key, { label, brick }]) => (
                  <li key={key} className="inline-flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`${brick} inline-block w-6 h-3.5 rounded-[3px] border-2`}
                      style={{ background: "var(--sb-block)", borderColor: "var(--sb-outline)" }}
                    />
                    {label}
                  </li>
                ))}
                <li className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-block w-6 h-3.5 rounded-[3px] border-2 border-dashed opacity-60"
                    style={{ borderColor: "var(--sb-outline)" }}
                  />
                  Still to build
                </li>
              </ul>
            </section>

            {/* The record */}
            <section aria-labelledby="record-heading" className="mt-20">
              <h2 id="record-heading" className="font-display font-extrabold text-2xl md:text-4xl">
                The record
              </h2>
              <div className="mt-6 space-y-6">
                {sorted.map(({ goal, status: s }) => (
                  <GoalEntry key={goal._id} goal={goal} status={s} />
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
};

export default Goals;
