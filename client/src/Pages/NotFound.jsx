import { Link } from "react-router-dom";
import SEO from "../Components/SEO";

// 404: a missing block in the set. Same voice as the rest, two ways out.
const NotFound = () => (
  <div className="px-5 md:px-8 pt-16 md:pt-24 pb-24">
    <SEO title="Page not found" description="This page doesn't exist." />
    <div className="mx-auto max-w-6xl grid gap-10 md:grid-cols-[minmax(0,1fr)_14rem] md:items-center">
      <div className="max-w-measure">
        <p className="tnum font-display font-extrabold text-lg">404</p>
        <h1
          className="font-display font-extrabold text-4xl md:text-6xl leading-[1.04] tracking-[-0.02em] mt-3"
          style={{ fontStretch: "108%" }}
        >
          This byte got lost in the spaghetti.
        </h1>
        <p className="text-xl leading-snug mt-5" style={{ color: "var(--sb-muted)" }}>
          The page doesn&rsquo;t exist, or it was untangled and moved somewhere else.
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 mt-8">
          <Link to="/blog" className="sb-block sb-press sb-action inline-flex items-center h-12 px-6 font-display font-bold no-underline">
            See all posts
          </Link>
          <Link to="/" className="sb-link font-bold">Go home</Link>
        </div>
      </div>
      {/* The gap in the set: three blocks and an empty outline */}
      <div aria-hidden="true" className="hidden md:grid grid-cols-2 gap-3 w-56">
        <span className="sb-block sb-topic-yellow h-24" />
        <span className="sb-block sb-topic-blue h-24" />
        <span className="sb-block sb-topic-green h-24" />
        <span className="h-24 rounded-block border-2 border-dashed opacity-60" style={{ borderColor: "var(--sb-outline)" }} />
      </div>
    </div>
  </div>
);

export default NotFound;
