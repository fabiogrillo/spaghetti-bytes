import { Link } from "react-router-dom";
import { BiPencil, BiListUl, BiTargetLock, BiSpreadsheet, BiRightArrowAlt } from "react-icons/bi";
import StatsDisplay from "../Components/StatsDisplay";
import SEO from "../Components/SEO";

// Admin home: the numbers, then the four things there are to do.

const TASKS = [
  { to: "/storyTable", label: "Manage posts", detail: "Edit, delete, cross-post to Dev.to and Hashnode", Icon: BiListUl },
  { to: "/create-goal", label: "New goal", detail: "Set a goal and its steps", Icon: BiTargetLock },
  { to: "/goalsTable", label: "Manage goals", detail: "Tick off steps, edit or delete goals", Icon: BiSpreadsheet },
];

const Manager = () => (
  <div className="px-5 md:px-8 pt-10 md:pt-14 pb-24">
    <SEO title="Dashboard" description="Admin dashboard." />
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="font-display font-extrabold text-4xl md:text-5xl leading-tight" style={{ fontStretch: "108%" }}>
          Dashboard
        </h1>
        <Link to="/editor" className="sb-block sb-press sb-action sb-btn no-underline h-12">
          <BiPencil aria-hidden="true" size={20} /> Write a new post
        </Link>
      </div>

      <StatsDisplay className="mt-8" />

      <h2 className="font-display font-extrabold text-2xl mt-14">Manage</h2>
      <ul className="grid gap-5 mt-5 md:grid-cols-3">
        {TASKS.map(({ to, label, detail, Icon }) => (
          <li key={to}>
            <Link to={to} className="sb-block sb-press flex items-start gap-4 p-5 h-full no-underline">
              <Icon aria-hidden="true" size={24} className="shrink-0 mt-0.5" />
              <span className="flex-1">
                <span className="font-display font-bold text-lg flex items-center gap-1">
                  {label} <BiRightArrowAlt aria-hidden="true" />
                </span>
                <span className="block text-sm mt-1" style={{ color: "var(--sb-muted)" }}>{detail}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

export default Manager;
