import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BiArrowBack, BiRightArrowAlt, BiPlus, BiX, BiCheck } from "react-icons/bi";
import { SiDevdotto, SiHashnode } from "react-icons/si";
import TipTapEditor from "../Components/TipTapEditor";
import LoadingSpinner from "../Components/LoadingSpinner";
import SEO from "../Components/SEO";
import { postFamily } from "../utils/topics";

// Write or edit a post in three steps: the card text, the post itself, then
// a last look and cross-posting. New posts keep a local draft as you type.

const STEPS = ["The card", "The post", "Publish"];

const excerpt = (html, length = 360) => {
  const text = new DOMParser().parseFromString(html || "", "text/html").body.textContent || "";
  return text.length > length ? `${text.slice(0, length).trim()}\u2026` : text;
};

const Field = ({ id, label, count, error, hint, children }) => (
  <div>
    <div className="flex items-baseline justify-between gap-4">
      <label htmlFor={id} className="sb-label">{label}</label>
      {count && <span className="tnum text-sm" style={{ color: "var(--sb-muted)" }}>{count}</span>}
    </div>
    {children}
    {hint && !error && <p id={`${id}-hint`} className="sb-hint">{hint}</p>}
    {error && <p id={`${id}-error`} role="alert" className="sb-error-text">{error}</p>}
  </div>
);

const StoryPublisher = () => {
  const { id } = useParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [tags, setTags] = useState([]);
  const [newTag, setNewTag] = useState("");
  const [content, setContent] = useState("");
  const [shareOnDevTo, setShareOnDevTo] = useState(false);
  const [shareOnHashnode, setShareOnHashnode] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const navigate = useNavigate();

  const maxTitleLength = 100;
  const maxSummaryLength = 1000;

  useEffect(() => {
    if (id) {
      fetchStory(id);
    }
  }, [id]);

  // Auto-save to localStorage
  useEffect(() => {
    if (!id && (title || summary || tags.length > 0 || content)) {
      setIsSaving(true);
      const saveTimer = setTimeout(() => {
        localStorage.setItem('draft', JSON.stringify({ title, summary, tags, content }));
        setLastSaved(new Date());
        setIsSaving(false);
      }, 2000);

      return () => clearTimeout(saveTimer);
    }
  }, [title, summary, tags, content, id]);

  // Load draft on mount
  useEffect(() => {
    if (!id) {
      const draft = localStorage.getItem('draft');
      if (draft) {
        const { title: draftTitle, summary: draftSummary, tags: draftTags, content: draftContent } = JSON.parse(draft);
        if (draftTitle) setTitle(draftTitle);
        if (draftSummary) setSummary(draftSummary);
        if (draftTags) setTags(draftTags);
        if (draftContent) setContent(draftContent);
      }
    }
  }, [id]);

  const fetchStory = async (storyId) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/stories/${storyId}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setTitle(data.title);
      setSummary(data.summary);
      setTags(data.tags);
      setContent(data.content);
      setShareOnDevTo(data.sharedOnDevTo || false);
      setShareOnHashnode(data.sharedOnHashnode || false);
    } catch (error) {
      console.error("Error fetching story:", error);
      setErrors({ load: "This post didn't load. Go back to the list and try again." });
    } finally {
      setLoading(false);
    }
  };

  const validateStep = (step) => {
    const newErrors = {};
    if (step === 1) {
      if (!title.trim()) newErrors.title = "Give the post a title.";
      if (!summary.trim()) newErrors.summary = "Write a summary: it shows on the post cards and in search results.";
    } else if (step === 2) {
      if (tags.length < 3) newErrors.tags = `Add at least 3 tags (${tags.length} so far).`;
      if (!content || content === "<p></p>") newErrors.content = "The post has no text yet.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0 });
    }
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
    setErrors({});
  };

  const handleSubmit = async () => {
    const storyData = {
      title,
      summary,
      tags,
      content,
      shareOnDevTo,
      shareOnHashnode,
    };

    try {
      setLoading(true);
      const response = await fetch(
        id ? `/api/stories/${id}` : "/api/stories/publish",
        {
          method: id ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(storyData),
        }
      );
      if (response.ok) {
        localStorage.removeItem('draft');
        navigate("/blog", { state: { success: true } });
      } else {
        const errorData = await response.json();
        const message = errorData.errors
          ? errorData.errors.map(e => e.msg || e.message).join(', ')
          : errorData.message || 'Unknown error';
        setErrors({ submit: `Failed to save story: ${message}` });
        setLoading(false);
      }
    } catch (error) {
      console.error("Network error:", error);
      setErrors({ submit: 'Network error — please try again.' });
      setLoading(false);
    }
  };

  const handleAddTag = () => {
    const tag = newTag.trim();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setNewTag("");
      setErrors((prevErrors) => ({ ...prevErrors, tags: "" }));
    }
  };

  const handleRemoveTag = (indexToRemove) => {
    setTags(tags.filter((_, index) => index !== indexToRemove));
  };

  const handleEditorChange = (htmlContent) => {
    setContent(htmlContent);
    setErrors((prevErrors) => ({ ...prevErrors, content: "" }));
  };

  if (loading && id) {
    return <LoadingSpinner message="Loading the post…" />;
  }

  const family = postFamily(tags);
  const describedBy = (field) => (errors[field] ? `${field}-error` : undefined);

  return (
    <div className="px-5 md:px-8 pt-10 md:pt-14 pb-24">
      <SEO title={id ? "Edit post" : "New post"} description="Admin: write a post." />
      <div className="mx-auto max-w-4xl">
        <Link to={id ? "/storyTable" : "/manager"} className="sb-link font-bold text-sm inline-flex items-center gap-1.5">
          <BiArrowBack aria-hidden="true" /> {id ? "All posts" : "Dashboard"}
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 mt-6">
          <h1 className="font-display font-extrabold text-4xl md:text-5xl leading-tight" style={{ fontStretch: "108%" }}>
            {id ? "Edit post" : "New post"}
          </h1>
          {!id && (
            <p className="text-sm" aria-live="polite" style={{ color: "var(--sb-muted)" }}>
              {isSaving ? "Saving draft\u2026" : lastSaved ? `Draft saved at ${new Date(lastSaved).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : "Drafts save on this device as you type"}
            </p>
          )}
        </div>

        {errors.load && <p role="alert" className="sb-error-text mt-4">{errors.load}</p>}

        <ol className="flex flex-wrap gap-2 mt-8" aria-label="Steps">
          {STEPS.map((label, index) => {
            const step = index + 1;
            const state = step < currentStep ? "done" : step === currentStep ? "current" : "next";
            return (
              <li
                key={label}
                aria-current={state === "current" ? "step" : undefined}
                className={`sb-block sb-block-sm inline-flex items-center gap-2 px-3 py-1.5 text-sm font-bold ${state === "current" ? "sb-fill-ink" : ""}`}
                style={state === "next" ? { color: "var(--sb-muted)" } : undefined}
              >
                <span className="tnum">{state === "done" ? <BiCheck aria-label="Done:" /> : `${step}.`}</span> {label}
              </li>
            );
          })}
        </ol>

        <div className="sb-block p-6 md:p-8 mt-6">
          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="font-display font-extrabold text-2xl">The card</h2>
              <Field id="post-title" label="Title" count={`${title.length}/${maxTitleLength}`} error={errors.title}>
                <input
                  id="post-title"
                  type="text"
                  className="sb-input font-display font-bold text-lg"
                  value={title}
                  maxLength={maxTitleLength}
                  aria-invalid={Boolean(errors.title)}
                  aria-describedby={describedBy("title")}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setErrors((prev) => ({ ...prev, title: "" }));
                  }}
                />
              </Field>
              <Field
                id="post-summary"
                label="Summary"
                count={`${summary.length}/${maxSummaryLength}`}
                error={errors.summary}
                hint="One or two sentences. It appears under the title on the blog and in link previews."
              >
                <textarea
                  id="post-summary"
                  rows={4}
                  className="sb-input"
                  value={summary}
                  maxLength={maxSummaryLength}
                  aria-invalid={Boolean(errors.summary)}
                  aria-describedby={errors.summary ? "post-summary-error" : "post-summary-hint"}
                  onChange={(e) => {
                    setSummary(e.target.value);
                    setErrors((prev) => ({ ...prev, summary: "" }));
                  }}
                />
              </Field>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="font-display font-extrabold text-2xl">The post</h2>
              <Field
                id="post-tag"
                label="Tags"
                count={`${tags.length} added`}
                error={errors.tags}
                hint="At least 3. Press Enter to add one. The tags decide the topic colour."
              >
                <div className="flex gap-2">
                  <input
                    id="post-tag"
                    type="text"
                    className="sb-input flex-1"
                    value={newTag}
                    aria-invalid={Boolean(errors.tags)}
                    aria-describedby={errors.tags ? "post-tag-error" : "post-tag-hint"}
                    onChange={(e) => {
                      setNewTag(e.target.value);
                      setErrors((prev) => ({ ...prev, tags: "" }));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                  />
                  <button type="button" onClick={handleAddTag} className="sb-block sb-press sb-btn">
                    <BiPlus aria-hidden="true" size={18} /> Add
                  </button>
                </div>
              </Field>
              {tags.length > 0 && (
                <ul className="flex flex-wrap items-center gap-2" aria-label="Tags added">
                  {tags.map((tag, index) => (
                    <li key={tag} className="sb-block sb-block-sm inline-flex items-center gap-1 pl-3 pr-1 py-1 text-sm font-bold">
                      {tag}
                      <button type="button" onClick={() => handleRemoveTag(index)} aria-label={`Remove tag ${tag}`} className="p-1.5">
                        <BiX aria-hidden="true" size={16} />
                      </button>
                    </li>
                  ))}
                  <li className="text-sm ml-1" style={{ color: "var(--sb-muted)" }}>
                    Topic: <span className={`${family.className} inline-block w-3 h-3 align-[-1px] rounded-[2px] border-2`} style={{ background: "var(--sb-block)", borderColor: "var(--sb-outline)" }} /> {family.label}
                  </li>
                </ul>
              )}

              <div>
                <p id="post-content-label" className="sb-label">Text</p>
                <TipTapEditor value={content} onChange={handleEditorChange} error={errors.content} />
                {errors.content && <p role="alert" className="sb-error-text">{errors.content}</p>}
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-8">
              <h2 className="font-display font-extrabold text-2xl">Publish</h2>

              <section aria-labelledby="preview-heading">
                <h3 id="preview-heading" className="sb-label">How the card will look</h3>
                <div className={`${family.className} sb-block p-5 mt-2`}>
                  <p className="font-display font-extrabold text-xs uppercase tracking-wide" style={{ fontStretch: "125%" }}>{family.label}</p>
                  <p className="font-display font-extrabold text-2xl leading-tight mt-2">{title}</p>
                  <p className="mt-2 max-w-measure">{summary}</p>
                </div>
                <p className="sb-hint">Tags: {tags.join(", ")}</p>
              </section>

              <section aria-labelledby="opening-heading">
                <h3 id="opening-heading" className="sb-label">Opening of the text</h3>
                <p className="max-w-measure mt-1" style={{ color: "var(--sb-muted)" }}>{excerpt(content)}</p>
              </section>

              <fieldset>
                <legend className="sb-label">Cross-post (with a canonical link back here)</legend>
                <div className="space-y-3 mt-2">
                  {[
                    { id: "devto", label: "Dev.to", Icon: SiDevdotto, checked: shareOnDevTo, set: setShareOnDevTo },
                    { id: "hashnode", label: "Hashnode", Icon: SiHashnode, checked: shareOnHashnode, set: setShareOnHashnode },
                  ].map(({ id: platform, label, Icon, checked, set }) => (
                    <label key={platform} htmlFor={`share-${platform}`} className="flex items-center gap-3 cursor-pointer w-fit">
                      <input
                        id={`share-${platform}`}
                        type="checkbox"
                        className="w-5 h-5 accent-current"
                        checked={checked}
                        onChange={(e) => set(e.target.checked)}
                      />
                      <Icon aria-hidden="true" size={20} />
                      <span className="font-bold">Publish on {label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {errors.submit && <p role="alert" className="sb-error-text">{errors.submit}</p>}
            </div>
          )}
        </div>

        <div className="flex justify-between items-center gap-4 mt-8">
          {currentStep > 1 ? (
            <button type="button" onClick={handleBack} className="sb-block sb-press sb-btn">
              <BiArrowBack aria-hidden="true" /> Back
            </button>
          ) : (
            <button type="button" onClick={() => navigate(id ? "/storyTable" : "/manager")} className="sb-block sb-press sb-btn">
              Cancel
            </button>
          )}
          {currentStep < 3 ? (
            <button type="button" onClick={handleNext} className="sb-block sb-press sb-fill-ink sb-btn">
              Next: {STEPS[currentStep]} <BiRightArrowAlt aria-hidden="true" />
            </button>
          ) : (
            <button type="button" onClick={handleSubmit} disabled={loading} className="sb-block sb-press sb-action sb-btn">
              {loading ? "Saving\u2026" : id ? "Save changes" : "Publish post"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default StoryPublisher;
