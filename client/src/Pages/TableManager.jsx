import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BiArrowBack, BiPencil, BiCheck } from "react-icons/bi";
import { SiDevdotto, SiHashnode } from "react-icons/si";
import ResponsiveTable from "../Components/ResponsiveTable";
import LoadingSpinner from "../Components/LoadingSpinner";
import { useConfirm } from "../Components/ConfirmDialog";
import { useToast } from "../Components/ToastProvider";
import SEO from "../Components/SEO";
import { formatDate, isoDate } from "../utils/format";

const PLATFORMS = {
  devto: { label: "Dev.to", Icon: SiDevdotto, flag: "sharedOnDevTo" },
  hashnode: { label: "Hashnode", Icon: SiHashnode, flag: "sharedOnHashnode" },
};

const TableManager = () => {
  const [stories, setStories] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [crosspostLoading, setCrosspostLoading] = useState({}); // { "id-platform": true }
  const [confirmDialog, confirm] = useConfirm();
  const toast = useToast();
  const navigate = useNavigate();

  const fetchStories = async () => {
    try {
      const response = await fetch("/api/stories?limit=100");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setStories(data.stories || []);
      setStatus("ready");
    } catch (error) {
      console.error("Error fetching stories:", error);
      setStatus("error");
    }
  };

  useEffect(() => {
    fetchStories();
  }, []);

  const deleteStory = async (id) => {
    const story = stories.find((s) => s._id === id);
    const ok = await confirm({
      title: "Delete this post?",
      body: `“${story?.title}” will be removed from the blog. This can't be undone.`,
      action: "Delete post",
    });
    if (!ok) return;
    try {
      const response = await fetch(`/api/stories/${id}`, { method: "DELETE", credentials: "include" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setStories((prev) => prev.filter((s) => s._id !== id));
      toast.success("Post deleted.");
    } catch (error) {
      console.error("Error deleting story:", error);
      toast.error("The post wasn't deleted. Check your session and try again.");
    }
  };

  const handleCrosspost = async (storyId, platform) => {
    const key = `${storyId}-${platform}`;
    setCrosspostLoading((prev) => ({ ...prev, [key]: true }));
    try {
      const res = await fetch(`/api/stories/${storyId}/crosspost`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ platforms: [platform] }),
      });
      if (!res.ok) throw new Error(await res.text());
      await fetchStories();
      toast.success(`Published on ${PLATFORMS[platform].label}.`);
    } catch (err) {
      console.error("Crosspost error:", err);
      toast.error(`Cross-posting to ${PLATFORMS[platform].label} failed. Is the API key set?`);
    } finally {
      setCrosspostLoading((prev) => ({ ...prev, [key]: false }));
    }
  };

  const columns = [
    {
      key: "title",
      label: "Post",
      className: "max-w-md",
      render: (story) => (
        <>
          <Link to={`/visualizer/${story._id}`} className="font-bold hover:underline underline-offset-4">{story.title}</Link>
          <p className="text-sm mt-1 line-clamp-2" style={{ color: "var(--sb-muted)" }}>{story.summary}</p>
        </>
      ),
    },
    {
      key: "tags",
      label: "Tags",
      render: (story) => (
        <span className="text-sm">
          {story.tags.slice(0, 3).join(", ")}
          {story.tags.length > 3 && <span style={{ color: "var(--sb-muted)" }}> +{story.tags.length - 3}</span>}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Published",
      render: (story) => <time className="tnum text-sm whitespace-nowrap" dateTime={isoDate(story.createdAt)}>{formatDate(story.createdAt)}</time>,
    },
    {
      key: "crosspost",
      label: "Cross-post",
      render: (story) => (
        <div className="flex flex-col items-start gap-2">
          {Object.entries(PLATFORMS).map(([platform, { label, Icon, flag }]) =>
            story[flag] ? (
              <span key={platform} className="inline-flex items-center gap-1.5 text-sm font-bold">
                <BiCheck aria-hidden="true" /> {label}
              </span>
            ) : (
              <button
                key={platform}
                type="button"
                onClick={() => handleCrosspost(story._id, platform)}
                disabled={crosspostLoading[`${story._id}-${platform}`]}
                className="sb-block sb-block-sm sb-press sb-btn sb-btn-sm"
              >
                <Icon aria-hidden="true" />
                {crosspostLoading[`${story._id}-${platform}`] ? "Publishing…" : label}
              </button>
            )
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="px-5 md:px-8 pt-10 md:pt-14 pb-24">
      <SEO title="Manage posts" description="Admin: manage posts." />
      <div className="mx-auto max-w-6xl">
        <Link to="/manager" className="sb-link font-bold text-sm inline-flex items-center gap-1.5">
          <BiArrowBack aria-hidden="true" /> Dashboard
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-6 mt-6">
          <h1 className="font-display font-extrabold text-4xl md:text-5xl leading-tight" style={{ fontStretch: "108%" }}>
            Posts
            {status === "ready" && <span className="tnum font-bold text-2xl ml-3" style={{ color: "var(--sb-muted)" }}>{stories.length}</span>}
          </h1>
          <button type="button" onClick={() => navigate("/editor")} className="sb-block sb-press sb-action sb-btn">
            <BiPencil aria-hidden="true" size={18} /> Write a new post
          </button>
        </div>

        <div className="mt-8">
          {status === "loading" && <LoadingSpinner message="Loading posts…" />}
          {status === "error" && (
            <div className="sb-block p-6">
              <p className="font-bold">The posts didn&rsquo;t load.</p>
              <button type="button" onClick={() => { setStatus("loading"); fetchStories(); }} className="sb-block sb-press sb-btn mt-4">
                Try again
              </button>
            </div>
          )}
          {status === "ready" && stories.length === 0 && (
            <p className="text-lg" style={{ color: "var(--sb-muted)" }}>No posts yet. The button above fixes that.</p>
          )}
          {status === "ready" && stories.length > 0 && (
            <ResponsiveTable
              data={stories}
              columns={columns}
              onEdit={(id) => navigate(`/story-publisher/${id}`)}
              onDelete={deleteStory}
              caption="All posts"
            />
          )}
        </div>
      </div>
      {confirmDialog}
    </div>
  );
};

export default TableManager;
