import { Link } from "react-router-dom";
import { FaGithub, FaLinkedinIn, FaMedium } from "react-icons/fa6";
import { BiRss } from "react-icons/bi";
import Logo from "./Logo";
import SupportNote, { supportEnabled } from "./SupportNote";

// The base of the set: where to read, where else to find me, the small print.

const ELSEWHERE = [
  { href: "https://github.com/fabiogrillo", label: "GitHub", Icon: FaGithub },
  { href: "https://www.linkedin.com/in/fabgrillo", label: "LinkedIn", Icon: FaLinkedinIn },
  { href: "https://medium.com/@fgrillo123", label: "Medium", Icon: FaMedium },
];

// Footer links are ink, underlined on hover: a list of red links is noise
const quiet = "no-underline hover:underline underline-offset-4 decoration-2";

const heading = "font-display font-extrabold uppercase text-xs tracking-wide mb-3";

const Footer = () => (
  <footer className="mt-auto bg-base-200 border-t-2" style={{ borderColor: "var(--sb-outline)" }}>
    <div className="mx-auto max-w-6xl px-5 md:px-8 pt-12 pb-10">
      <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo tagline />
          <p className="mt-4 max-w-xs text-sm" style={{ color: "var(--sb-muted)" }}>
            A blog by Fabio Grillo about the software he builds, breaks and fixes.
          </p>
          {supportEnabled && (
            <p className="mt-4 text-sm font-bold">
              <SupportNote compact />
            </p>
          )}
        </div>

        <nav aria-labelledby="footer-read">
          <h2 id="footer-read" className={heading} style={{ fontStretch: "125%" }}>Read</h2>
          <ul className="space-y-2 text-sm">
            <li><Link to="/blog" className={quiet}>All posts</Link></li>
            <li><Link to="/goals" className={quiet}>Goals</Link></li>
            <li><a href="/#newsletter" className={quiet}>Newsletter</a></li>
            <li>
              <a href="/rss.xml" className={`${quiet} inline-flex items-center gap-1`}>
                <BiRss aria-hidden="true" /> RSS feed
              </a>
            </li>
          </ul>
        </nav>

        <nav aria-labelledby="footer-elsewhere">
          <h2 id="footer-elsewhere" className={heading} style={{ fontStretch: "125%" }}>Elsewhere</h2>
          <ul className="space-y-2 text-sm">
            {ELSEWHERE.map(({ href, label, Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className={`${quiet} inline-flex items-center gap-1.5`}>
                  <Icon aria-hidden="true" /> {label}
                </a>
              </li>
            ))}
            <li><Link to="/contacts" className={quiet}>Contacts</Link></li>
          </ul>
        </nav>

        <nav aria-labelledby="footer-site">
          <h2 id="footer-site" className={heading} style={{ fontStretch: "125%" }}>Small print</h2>
          <ul className="space-y-2 text-sm">
            <li><Link to="/privacy" className={quiet}>Privacy policy</Link></li>
            <li>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event("sb:cookie-settings"))}
                className={`${quiet} text-left`}
              >
                Cookie settings
              </button>
            </li>
          </ul>
        </nav>
      </div>

      <div
        className="mt-12 pt-6 border-t-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs"
        style={{ borderColor: "var(--sb-outline)", color: "var(--sb-muted)" }}
      >
        <p className="tnum">&copy; {new Date().getFullYear()} Fabio Grillo</p>
        <p className="font-mono">{"// TODO: untangle the rest of the spaghetti. Eventually."}</p>
      </div>
    </div>
  </footer>
);

export default Footer;
