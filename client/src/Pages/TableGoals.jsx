import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BiArrowBack, BiPlus } from "react-icons/bi";
import ResponsiveTable from "../Components/ResponsiveTable";
import LoadingSpinner from "../Components/LoadingSpinner";
import { useConfirm } from "../Components/ConfirmDialog";
import { useToast } from "../Components/ToastProvider";
import SEO from "../Components/SEO";
import { formatDate, isoDate } from "../utils/format";

// Steps as a row of small blocks, like the towers on the public page
const StepRow = ({ steps }) => {
  const done = steps.filter((s) => s.completed).length;
  return (
    <div className="flex flex-col gap-1.5">
      <span aria-hidden="true" className="flex flex-wrap gap-1">
        {steps.map((step) => (
          <span
            key={step._id}
            className={`${step.completed ? "sb-topic-green" : ""} w-3.5 h-3.5 rounded-[2px] border-2`}
            style={{ borderColor: "var(--sb-outline)", background: step.completed ? "var(--sb-block)" : "transparent" }}
          />
        ))}
      </span>
      <span className="tnum text-sm font-bold">{done} of {steps.length} steps</span>
    </div>
  );
};

const TableGoals = () => {
  const [goals, setGoals] = useState([]);
  const [status, setStatus] = useState("loading");
  const [confirmDialog, confirm] = useConfirm();
  const toast = useToast();
  const navigate = useNavigate();

  const fetchGoals = async () => {
    try {
      const response = await fetch("/api/goals?limit=100");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setGoals(data.goals || []);
      setStatus("ready");
    } catch (error) {
      console.error("Error fetching goals:", error);
      setStatus("error");
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const deleteGoal = async (id) => {
    const goal = goals.find((g) => g._id === id);
    const ok = await confirm({
      title: "Delete this goal?",
      body: `“${goal?.title}” and its steps will disappear from the Goals page. This can't be undone.`,
      action: "Delete goal",
    });
    if (!ok) return;
    try {
      const response = await fetch(`/api/goals/${id}`, { method: "DELETE", credentials: "include" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setGoals((prev) => prev.filter((g) => g._id !== id));
      toast.success("Goal deleted.");
    } catch (error) {
      console.error("Error deleting goal:", error);
      toast.error("The goal wasn't deleted. Check your session and try again.");
    }
  };

  const columns = [
    {
      key: "title",
      label: "Goal",
      className: "max-w-md",
      render: (goal) => (
        <>
          <span className="font-bold">{goal.title}</span>
          {goal.description && <p className="text-sm mt-1 line-clamp-2" style={{ color: "var(--sb-muted)" }}>{goal.description}</p>}
        </>
      ),
    },
    { key: "progress", label: "Progress", render: (goal) => <StepRow steps={goal.steps || []} /> },
    {
      key: "createdAt",
      label: "Started",
      render: (goal) => <time className="tnum text-sm whitespace-nowrap" dateTime={isoDate(goal.createdAt)}>{formatDate(goal.createdAt)}</time>,
    },
  ];

  return (
    <div className="px-5 md:px-8 pt-10 md:pt-14 pb-24">
      <SEO title="Manage goals" description="Admin: manage goals." />
      <div className="mx-auto max-w-6xl">
        <Link to="/manager" className="sb-link font-bold text-sm inline-flex items-center gap-1.5">
          <BiArrowBack aria-hidden="true" /> Dashboard
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-6 mt-6">
          <h1 className="font-display font-extrabold text-4xl md:text-5xl leading-tight" style={{ fontStretch: "108%" }}>
            Goals
            {status === "ready" && <span className="tnum font-bold text-2xl ml-3" style={{ color: "var(--sb-muted)" }}>{goals.length}</span>}
          </h1>
          <button type="button" onClick={() => navigate("/create-goal")} className="sb-block sb-press sb-action sb-btn">
            <BiPlus aria-hidden="true" size={18} /> New goal
          </button>
        </div>

        <div className="mt-8">
          {status === "loading" && <LoadingSpinner message="Loading goals…" />}
          {status === "error" && (
            <div className="sb-block p-6">
              <p className="font-bold">The goals didn&rsquo;t load.</p>
              <button type="button" onClick={() => { setStatus("loading"); fetchGoals(); }} className="sb-block sb-press sb-btn mt-4">
                Try again
              </button>
            </div>
          )}
          {status === "ready" && goals.length === 0 && (
            <p className="text-lg" style={{ color: "var(--sb-muted)" }}>No goals yet.</p>
          )}
          {status === "ready" && goals.length > 0 && (
            <ResponsiveTable
              data={goals}
              columns={columns}
              onEdit={(id) => navigate(`/create-goal/${id}`)}
              onDelete={deleteGoal}
              caption="All goals"
            />
          )}
        </div>
      </div>
      {confirmDialog}
    </div>
  );
};

export default TableGoals;
