import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BiArrowBack, BiPlus, BiTrash } from "react-icons/bi";
import LoadingSpinner from "../Components/LoadingSpinner";
import SEO from "../Components/SEO";

// Create or edit a goal: what it is, then its steps. Ticking a step here is
// what makes the tower grow on the Goals page.
const GoalPublisher = () => {
  const { id } = useParams();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [steps, setSteps] = useState([{ description: "", completed: false }]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const lastStepRef = useRef(null);
  const focusNewStep = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    const fetchGoal = async () => {
      try {
        const response = await fetch(`/api/goals/${id}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        setTitle(data.title);
        setDescription(data.description);
        setSteps(data.steps?.length ? data.steps : [{ description: "", completed: false }]);
      } catch (error) {
        console.error("Error fetching goal:", error);
        setErrors({ load: "This goal didn't load. Go back to the list and try again." });
      } finally {
        setLoading(false);
      }
    };
    fetchGoal();
  }, [id]);

  useEffect(() => {
    if (focusNewStep.current) {
      lastStepRef.current?.focus();
      focusNewStep.current = false;
    }
  }, [steps.length]);

  const updateStep = (index, patch) => {
    setSteps((prev) => prev.map((step, i) => (i === index ? { ...step, ...patch } : step)));
    setErrors((prev) => ({ ...prev, steps: "" }));
  };

  const addStep = () => {
    focusNewStep.current = true;
    setSteps((prev) => [...prev, { description: "", completed: false }]);
  };

  const removeStep = (index) => {
    setSteps((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const validate = () => {
    const next = {};
    if (!title.trim()) next.title = "Give the goal a title.";
    if (!description.trim()) next.description = "Say in a sentence what done looks like.";
    if (steps.some((s) => !s.description.trim())) next.steps = "Every step needs a description, or remove the empty ones.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const response = await fetch(id ? `/api/goals/${id}` : "/api/goals", {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title: title.trim(), description: description.trim(), steps }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || data.error || `HTTP ${response.status}`);
      }
      navigate("/goalsTable");
    } catch (error) {
      console.error("Error saving goal:", error);
      setErrors({ submit: `The goal wasn't saved: ${error.message}` });
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading the goal…" />;

  const done = steps.filter((s) => s.completed).length;

  return (
    <div className="px-5 md:px-8 pt-10 md:pt-14 pb-24">
      <SEO title={id ? "Edit goal" : "New goal"} description="Admin: edit a goal." />
      <div className="mx-auto max-w-3xl">
        <Link to="/goalsTable" className="sb-link font-bold text-sm inline-flex items-center gap-1.5">
          <BiArrowBack aria-hidden="true" /> All goals
        </Link>
        <h1 className="font-display font-extrabold text-4xl md:text-5xl leading-tight mt-6" style={{ fontStretch: "108%" }}>
          {id ? "Edit goal" : "New goal"}
        </h1>
        {errors.load && <p role="alert" className="sb-error-text mt-4">{errors.load}</p>}

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-8">
          <div className="sb-block p-6 md:p-8 space-y-6">
            <div>
              <label htmlFor="goal-title" className="sb-label">Title</label>
              <input
                id="goal-title"
                type="text"
                className="sb-input font-display font-bold text-lg"
                value={title}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? "goal-title-error" : undefined}
                onChange={(e) => { setTitle(e.target.value); setErrors((p) => ({ ...p, title: "" })); }}
              />
              {errors.title && <p id="goal-title-error" role="alert" className="sb-error-text">{errors.title}</p>}
            </div>
            <div>
              <label htmlFor="goal-description" className="sb-label">What done looks like</label>
              <textarea
                id="goal-description"
                rows={3}
                className="sb-input"
                value={description}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? "goal-description-error" : undefined}
                onChange={(e) => { setDescription(e.target.value); setErrors((p) => ({ ...p, description: "" })); }}
              />
              {errors.description && <p id="goal-description-error" role="alert" className="sb-error-text">{errors.description}</p>}
            </div>
          </div>

          <fieldset className="sb-block p-6 md:p-8" aria-describedby={errors.steps ? "goal-steps-error" : undefined}>
            <legend className="sr-only">Steps</legend>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="font-display font-extrabold text-2xl" aria-hidden="true">Steps</h2>
              <p className="tnum text-sm font-bold" style={{ color: "var(--sb-muted)" }}>{done} of {steps.length} done</p>
            </div>
            <p className="sb-hint mt-1">Each step is a brick. Tick it when it&rsquo;s done.</p>

            <ol className="mt-5 space-y-3">
              {steps.map((step, index) => (
                <li key={step._id || index} className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    className="w-5 h-5 shrink-0 accent-current"
                    checked={Boolean(step.completed)}
                    aria-label={`Step ${index + 1} done`}
                    onChange={(e) => updateStep(index, { completed: e.target.checked })}
                  />
                  <label htmlFor={`goal-step-${index}`} className="sr-only">Step {index + 1}</label>
                  <input
                    id={`goal-step-${index}`}
                    ref={index === steps.length - 1 ? lastStepRef : undefined}
                    type="text"
                    className="sb-input flex-1"
                    value={step.description}
                    aria-invalid={Boolean(errors.steps) && !step.description.trim()}
                    style={step.completed ? { textDecoration: "line-through", color: "var(--sb-muted)" } : undefined}
                    onChange={(e) => updateStep(index, { description: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (index === steps.length - 1) addStep();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => removeStep(index)}
                    disabled={steps.length === 1}
                    aria-label={`Remove step ${index + 1}`}
                    className="sb-block sb-block-sm sb-press sb-btn sb-btn-sm shrink-0"
                  >
                    <BiTrash aria-hidden="true" size={16} />
                  </button>
                </li>
              ))}
            </ol>
            {errors.steps && <p id="goal-steps-error" role="alert" className="sb-error-text">{errors.steps}</p>}
            <button type="button" onClick={addStep} className="sb-block sb-press sb-btn mt-5">
              <BiPlus aria-hidden="true" size={18} /> Add a step
            </button>
          </fieldset>

          {errors.submit && <p role="alert" className="sb-error-text">{errors.submit}</p>}

          <div className="flex justify-between items-center gap-4">
            <button type="button" onClick={() => navigate("/goalsTable")} className="sb-block sb-press sb-btn">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="sb-block sb-press sb-action sb-btn">
              {saving ? "Saving…" : id ? "Save changes" : "Create goal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GoalPublisher;
