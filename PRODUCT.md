# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: developers and engineers.** They usually arrive on a single post from search, Dev.to or Hashnode (cross-posts carry a canonical link back), looking for a detailed technical explanation, and read it end to end, often on desktop next to their own code, sometimes on a phone.
- **Secondary: people evaluating the author professionally** (recruiters, hiring managers, potential collaborators). They skim the home page, a couple of posts and the Goals page to judge depth, consistency and personality.
- **The author himself**, who uses the blog and the Goals page as a public log of what he learns.

## Product Purpose

Spaghetti Bytes is the personal technical blog of Fabio Grillo, a software engineer. It publishes in-depth technical posts and tracks his personal learning goals in public.

Success, in order of weight for the reader-facing site:
1. Posts are read in full and readers come back.
2. Readers subscribe to the newsletter (double opt-in; subscribers get an email for each new post).
3. The site builds professional visibility: depth, consistency and a recognisable voice.
4. It stays a usable personal learning log, even with few readers.

## Positioning

A single engineer writing detailed technical posts without taking himself too seriously: rigorous content, a playful and self-ironic frame (the "spaghetti code" / pasta-kitchen metaphor in the name and logo). Neither a corporate engineering blog nor a meme site.

## Operating Context

- Readers: article pages (`/visualizer/:storyId`) with table of contents, reading progress bar and share buttons; the blog wall (`/blog`) with search and tag filters; home (`/`); Goals (`/goals`); contacts (`/contacts`, `mailto:` links only, no form); privacy and unsubscribe pages.
- Distribution: RSS/Atom/JSON feeds, sitemap, server-rendered previews for social cards, cross-posting to Dev.to and Hashnode.
- Author: admin-only editor (TipTap) and management tables; only the author sees them.

## Capabilities and Constraints

- React 18 SPA built with Vite, Tailwind 3 + DaisyUI + @tailwindcss/typography, Framer Motion; Express 5 API on MongoDB; deployed on Vercel.
- Post bodies are stored HTML produced by the TipTap editor (headings, paragraphs, lists, code blocks with syntax highlighting, images, links) and rendered through `prose` styles: any typography change restyles every existing post.
- Light and dark themes, persisted in localStorage; both must keep working.
- Language: English only, for both content and interface.
- Cookie consent banner and settings, donation button (PayPal), newsletter signup widget.
- `build.assetsDir` must stay `static` (Vercel routing).

## Brand Commitments

- Name: **Spaghetti Bytes**.
- **The logo is `client/public/logo.svg`**: four isometric slabs (red, yellow, blue, green, black outlines) stacked slightly out of line. It replaced the earlier raster "pasta machine" in December 2026, keeping its colours. Favicons, app icons and `og-image.png` are rendered from the SVG; change the SVG first, then re-render them.
- Voice: technical and precise, with self-irony; playful but never at the expense of clarity.

## Evidence on Hand

- Real published posts and goals in the production database (visible at https://www.spaghettibytes.blog).
- Logo and favicons in `client/public/`.
- No testimonials, subscriber counts, press or employer endorsements are on record: do not invent any.

## Product Principles

1. The post is the product: every page should either lead to reading or make reading better.
2. Rigour first, wit second: humour lives in the framing, never in place of the explanation.
3. One author, one voice: the site should feel made by this person, not by a template.
4. Respect the reader's attention: no decoration that competes with the text.
5. Fast and accessible by default, in both themes and on mobile.

## Accessibility & Inclusion

No product-specific requirement established beyond WCAG AA contrast and keyboard/screen-reader usability for all reader-facing pages, in both themes.
