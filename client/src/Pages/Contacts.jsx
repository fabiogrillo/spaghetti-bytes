import { useState } from "react";
import { Link } from "react-router-dom";
import { FaGithub, FaLinkedinIn, FaMedium } from "react-icons/fa6";
import { BiCopy, BiCheck } from "react-icons/bi";
import SEO from "../Components/SEO";

// Contacts: email first (the one channel I answer reliably), then the other
// places, then the questions people actually ask. No form, no chatbot.

const EMAIL = "spaghettibytes.blog@gmail.com";

const ELSEWHERE = [
  { href: "https://github.com/fabiogrillo", label: "GitHub", note: "Code from the posts, and the blog itself", Icon: FaGithub },
  { href: "https://www.linkedin.com/in/fabgrillo", label: "LinkedIn", note: "Work, and the occasional post", Icon: FaLinkedinIn, brand: "sb-brand-linkedin" },
  { href: "https://medium.com/@fgrillo123", label: "Medium", note: "Older writing", Icon: FaMedium },
];

const FAQ = [
  {
    q: "Can I write a guest post or collaborate?",
    a: <>I&rsquo;m open to guest posts and collaborations. Email me the idea and we can talk through the details.</>,
  },
  {
    q: "Can I use your code in my projects?",
    a: <>Most of the code on this blog is open source and free to use. Check the licence mentioned in each post or repository.</>,
  },
  {
    q: "Do you take on consulting work?",
    a: <>Yes, for web development projects. Send me your requirements and I&rsquo;ll tell you honestly whether I can help.</>,
  },
  {
    q: "How often do you publish?",
    a: (
      <>
        The goal is one post a month. <Link to="/goals" className="sb-link font-bold">The Goals page</Link> shows
        how that&rsquo;s going. The <a href="/#newsletter" className="sb-link font-bold">newsletter</a> tells you
        when one is out.
      </>
    ),
  },
];

const Contacts = () => {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the address is on screen and is a mailto link
    }
  };

  return (
    <div className="px-5 md:px-8 pt-10 md:pt-14 pb-24">
      <SEO
        title="Contacts"
        description="Get in touch with Fabio Grillo: email, GitHub, LinkedIn. Questions about posts, collaborations and consulting."
      />
      <div className="mx-auto max-w-6xl">
        <header className="max-w-measure">
          <h1
            className="font-display font-extrabold text-4xl md:text-6xl leading-[1.04] tracking-[-0.02em]"
            style={{ fontStretch: "108%" }}
          >
            Say hi
          </h1>
          <p className="text-xl leading-snug mt-5" style={{ color: "var(--sb-muted)" }}>
            A question about a post, a correction, an idea, or just hello. I usually reply within a
            couple of days; if it&rsquo;s urgent, say so in the subject.
          </p>
        </header>

        <div className="grid gap-6 mt-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <section aria-labelledby="email-heading" className="sb-block p-6 md:p-8">
            <h2 id="email-heading" className="font-display font-extrabold text-xl">Email</h2>
            <p className="mt-2" style={{ color: "var(--sb-muted)" }}>
              The best way to reach me, for anything from a typo to a collaboration.
            </p>
            <a
              href={`mailto:${EMAIL}`}
              className="sb-link font-mono text-lg md:text-xl font-bold mt-5 inline-block"
            >
              {/* Wrap after the @ on narrow screens, never inside a word */}
              {EMAIL.split("@")[0]}@<wbr />{EMAIL.split("@")[1]}
            </a>
            <div className="flex flex-wrap items-center gap-3 mt-5">
              <a href={`mailto:${EMAIL}`} className="sb-block sb-press sb-action inline-flex items-center h-11 px-5 font-display font-bold no-underline">
                Write an email
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="sb-block sb-press inline-flex items-center gap-2 h-11 px-4 font-display font-bold"
              >
                {copied ? <BiCheck aria-hidden="true" size={18} /> : <BiCopy aria-hidden="true" size={18} />}
                Copy address
              </button>
              <span role="status" className="text-sm font-bold">{copied ? "Copied" : ""}</span>
            </div>
          </section>

          <section aria-labelledby="elsewhere-heading" className="sb-block p-6 md:p-8">
            <h2 id="elsewhere-heading" className="font-display font-extrabold text-xl">Elsewhere</h2>
            <ul className="mt-4 divide-y-2" style={{ borderColor: "var(--sb-outline)" }}>
              {ELSEWHERE.map(({ href, label, note, Icon, brand }) => (
                <li key={label} className="py-3 first:pt-0 last:pb-0" style={{ borderColor: "var(--sb-outline)" }}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 no-underline">
                    <span className="sb-block-sm inline-flex items-center justify-center w-10 h-10 border-2 rounded-block shrink-0" style={{ borderColor: "var(--sb-outline)" }}>
                      <Icon aria-hidden="true" size={18} className={brand} />
                    </span>
                    <span>
                      <span className="font-bold block group-hover:underline underline-offset-4">{label}</span>
                      <span className="text-sm" style={{ color: "var(--sb-muted)" }}>{note}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section aria-labelledby="faq-heading" className="mt-16 max-w-measure">
          <h2 id="faq-heading" className="font-display font-extrabold text-2xl md:text-3xl">Before you ask</h2>
          <div className="mt-5 space-y-3">
            {FAQ.map(({ q, a }) => (
              <details key={q} className="sb-block sb-block-sm group">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4 px-4 py-3 font-bold">
                  {q}
                  <span aria-hidden="true" className="font-mono text-lg leading-none group-open:hidden">+</span>
                  <span aria-hidden="true" className="font-mono text-lg leading-none hidden group-open:inline">&minus;</span>
                </summary>
                <p className="px-4 pb-4">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Contacts;
