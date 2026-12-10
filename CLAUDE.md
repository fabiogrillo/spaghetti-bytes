# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Spaghetti Bytes is a full-stack blog platform built with React (Vite), Express 5, and MongoDB. It has a building-block design system (see `DESIGN.md`), a TipTap rich-text editor for posts, goals tracking, a newsletter with double opt-in, cross-posting to Dev.to/Hashnode, and admin pages for managing content.

## Development Commands

### Full Stack Development (from root)
```bash
# Install dependencies for all packages
npm install
cd client && npm install
cd ../server && npm install

npm run dev                  # Run server (nodemon) and client (Vite) concurrently
npm run build                # Build the client (the server has no build step)
npm start                    # Start the server
npm test                     # Server tests, then client tests
npm run analyze              # Client bundle treemap
```

The root package only holds `concurrently` and scripts that delegate to `client/` and `server/`. Do not add app dependencies there: they belong in `client/package.json` or `server/package.json`.

### Client Development (from /client directory)
```bash
npm start                    # Start Vite dev server (port 3000)
npm run build                # Create production build into client/build
npm run preview              # Serve the production build locally
npm test                     # Run Vitest (watch mode; `npx vitest run` for a single run)
npm run analyze              # Build + open bundle treemap (build/stats.html)
```

### Server Development (from /server directory)
```bash
npm run dev                  # Start with nodemon (hot reload)
npm start                    # Production server (port 5000)
npm test                     # node:test startup smoke tests
node scripts/clearSessions.js  # Delete ALL sessions in the DB pointed to by server/.env
```

## Architecture

### Monorepo Structure
Client (React + Vite) and server (Express) are separate npm packages under a common root. The dev proxy routing `/api` to `http://localhost:5000` is configured in `client/vite.config.mjs`.

### Authentication
- **Session-based only**: Passport local strategy + express-session, sessions stored in MongoDB via connect-mongo (cookie `sessionId`, `sameSite: strict` in production).
- There are no JWTs and no `Authorization: Bearer` support.
- `passport.deserializeUser` loads `req.user` **without** the password hash.
- `server/middleware/auth.js` exports `requireAuth` (logged in and not banned/suspended) and `requireAdmin` (role `admin` or `superadmin`). Always apply `requireAdmin` AFTER `requireAuth`.
- Login is `POST /api/login`, logout `POST /api/logout`, session check `GET /api/auth/check`, all defined directly in `server/server.js`.

### Client Architecture (`/client`)

**State Management:**
- React hooks for local state; no Redux.
- Authentication state is checked in `App.jsx` via `/api/auth/check` and passed down through props.

**Key Components:**
- `ImprovedNavbar.jsx` - Main navigation with auth state and theme toggle
- `TipTapEditor.jsx` - Rich text editor with syntax highlighting and image insertion with alt text (select an image to edit its alt). Edit mode uses the article typography from `utils/article.js`; read-only mode adds no styles: the page owns typography
- `PostBlock.jsx` - A post as a block (topic colour, spec line, reading position); used by Home, Blog and related posts
- `NewsletterWidget.jsx` - Newsletter signup; `SupportNote.jsx` - PayPal support link (hidden unless `VITE_PAYPAL_USERNAME` is set)
- `CookieBanner.jsx` / `CookieSettings.jsx` - Consent; Google Analytics loads only after consent (`utils/consent.js`)
- `StatsDisplay.jsx` - Post, goal and newsletter-subscriber counters for the admin dashboard (`/api/analytics/quick-stats`, `/api/newsletter/stats`)
- `utils/topics.js` maps free-text tags to three topic families; `utils/format.js` holds the one date format and post numbering

**API calls:** most pages call `fetch('/api/...')` directly; `src/Api.js` is an axios instance (dynamic baseURL, credentials included, 401 interceptor) used by a few components.

**Routing (React Router v7):**
- Public: `/`, `/blog`, `/goals`, `/contacts`, `/privacy`, `/unsubscribe`, `/visualizer/:storyId`, `/login`
- Admin (wrapped in `ProtectedRoute`): `/editor`, `/story-publisher/:id?`, `/storyTable`, `/manager`, `/create-goal/:id?`, `/goalsTable`

The contact page only uses `mailto:` links; there is no contact form or chatbot backend.

### Server Architecture (`/server`)

**MVC Pattern:**
- `models/` - Mongoose schemas: User, Story, Goal, Newsletter, Analytics
- `controllers/` - Business logic
- `routes/` - Express routers mounted in `server.js`
- `middleware/` - auth, validation, rate limiting, caching, Mongo sanitization

**Key Middleware:**
- `middleware/auth.js` - Session auth guards (see above)
- `middleware/mongoSanitize.js` - Strips `$`-prefixed and dotted keys from `req.body` and from the query string (installed as the app's `query parser`)
- `middleware/rateLimiter.js` - `apiLimiter` (100 req / 15 min on `/api/`), `authLimiter` (5 failed logins / 15 min), `newsletterLimiter` (3 / hour)
- `middleware/cacheRoutes.js` - In-memory response cache (`utils/simpleCache.js`): story 10 min, story list 5 min. Admin endpoints `/api/admin/cache/{stats,clear}` require admin.
- `middleware/validation.js` - express-validator rules for newsletter, login, pagination

**Security:**
- Helmet (CSP configured in `server.js`), CORS allowlist, rate limiting, bcrypt password hashing
- **The server refuses to start without `MONGODB_URI` and `SESSION_SECRET`.** Never add fallback secrets.

### Express 5 Notes

The server runs Express 5. Things that differ from Express 4 and already bit this repo:
- **`req.query` is a read-only getter** that re-parses on every access. Never assign to it or rely on mutating it; transform the query string in the `query parser` instead. Middleware written for Express 4 that does `req.query = ...` (e.g. `express-mongo-sanitize`) throws on every request.
- **Wildcard routes need a name**: `app.get('*')` throws at startup; use `'/{*splat}'`.
- **`req.body` is `undefined`** when no body parser matched; `server.js` defaults it to `{}`.
- Express-validator sanitizers like `.toInt()` on query params do not persist into `req.query`.

### Deployment (Vercel)

Configuration in `vercel.json` (legacy `builds`):
- Backend: `@vercel/node` builds `server/server.js` (the exported app is the function)
- Frontend: `@vercel/static-build` builds `client/` into `build`
- Routes: `/api/*`, the feeds, `/sitemap.xml` and `/robots.txt` → server; `/static/*` and root-level assets → client; everything else → `client/index.html`
- Preview deployments are protected by Vercel Authentication
- Environment variables are set in the Vercel dashboard

**Environment Variables (server):**
```
MONGODB_URI             # Required. MongoDB connection string
SESSION_SECRET          # Required. express-session secret
EMAIL_USER / EMAIL_PASS # Gmail account + app password for nodemailer (newsletter)
EMAIL_SERVICE           # Optional, nodemailer service name (default gmail)
ADMIN_EMAIL             # New-subscriber notifications
FRONTEND_URL / SITE_URL # Public site URL used in emails, feeds, canonical links
DEVTO_API_KEY           # Optional, cross-posting to Dev.to
HASHNODE_API_KEY, HASHNODE_PUBLICATION_ID  # Optional, cross-posting to Hashnode
RATE_LIMIT_WHITELIST    # Optional, comma-separated IPs exempt from apiLimiter
NODE_ENV                # "production" on Vercel
```

## Newsletter System

- Double opt-in: `POST /api/newsletter/subscribe` stores a pending subscriber and emails a confirmation link (`/api/newsletter/confirm/:token`).
- Tokens are 32 random bytes (hex). Unsubscribe via `/api/newsletter/unsubscribe/:token` or by requesting a link by email.
- Publishing a story calls `notifyNewArticle`, which emails all active subscribers.
- URLs in emails come from env vars (`FRONTEND_URL`/`SITE_URL`), with localhost in development. Never hardcode localhost.

## Theme System

The visual system is documented in `DESIGN.md` (tokens, rules, components). In short:
- Tailwind + DaisyUI with two themes, `light` (putty) and `dark` (charcoal), selected by `data-theme` on `<html>`. An inline script in `index.html` applies the saved or system theme before first paint.
- Building blocks: `.sb-block` (ink outline + hard 4px extrusion), `.sb-press` (pressable), fills `.sb-action` (red, actions only), `.sb-topic-yellow|blue|green` (topic families), `.sb-fill-ink`. Defined in `client/src/index.css`.
- Colour vars `--sb-ink`, `--sb-muted`, `--sb-link`, `--sb-outline`, `--sb-extrude` switch per theme; use them instead of `text-base-content/70`-style opacity.
- Fonts are self-hosted via Fontsource: Archivo (display), Atkinson Hyperlegible Next (body), JetBrains Mono (code).
- Reading text is capped at `max-w-measure` (38rem). Numbers use tabular figures (`.tnum`). Red is for actions only.
- Admin pages use the same blocks plus the form parts `.sb-input`, `.sb-label`, `.sb-hint`, `.sb-error-text` and `.sb-btn` (button geometry; add `sb-block sb-press` and a fill). Modals go through `Components/Dialog.jsx` (native `<dialog>`); destructive actions confirm with `useConfirm()` from `ConfirmDialog.jsx`; feedback goes through `useToast()`.

## Performance

**Server-side:**
- Compression middleware (level 6, 1KB threshold)
- In-memory response caching (per function instance; it does not persist across Vercel instances)
- MongoDB queries use `lean()` / `select()` where possible

**Client-side:**
- Vite (Rolldown) build: production build takes well under a second
- Framer Motion for animations
- Bundle analysis via `npm run analyze` (rollup-plugin-visualizer)
- The main chunk is ~990 kB (~308 kB gzip) and currently unsplit; `build.rolldownOptions.output` is where manual chunking would go

## Client Build Tooling (Vite)

The client was migrated from Create React App to Vite. Conventions that matter:

- **Env vars use `import.meta.env`, not `process.env`.** Only variables prefixed `VITE_` are exposed to the bundle. Current ones: `VITE_SITE_URL`, `VITE_PAYPAL_USERNAME`. Use `import.meta.env.PROD`/`.DEV` in place of `process.env.NODE_ENV`.
- **Files containing JSX must use the `.jsx` extension.** Vite will not parse JSX inside `.js`. Pure-JS modules (`Api.js`, `hooks/`, `utils/`) correctly stay `.js`.
- **`index.html` lives at `client/` root**, not in `public/`, and loads the app via `<script type="module" src="/src/index.jsx">`.
- **`build.assetsDir` is set to `static`** so output paths keep matching the `/static/(.*)` route already declared in `vercel.json`. Changing it silently breaks production asset loading while local builds still pass.
- **`postcss.config.js` is required.** react-scripts wired Tailwind in implicitly by detecting `tailwind.config.js`; Vite does not, and without it `@apply` passes through unprocessed and the site ships nearly styleless.
- **The config is `vite.config.mjs`**, not `.js`, because `rollup-plugin-visualizer` is ESM-only while the package itself is CommonJS.
- **`overrides` in `client/package.json` pins `postcss-selector-parser` to `^6.1.6`** because `@tailwindcss/typography` pins an exact vulnerable version. Drop it once typography stops pinning.

## Testing & CI

**Server tests** (`server/__tests__/`, Node's built-in `node:test`, no extra deps):
- `startup.test.js` loads the real `server.js` with `NODE_ENV=production` and fake secrets, with `mongoose.connect` stubbed, and checks that requests work, injection is stripped, admin routes are guarded, and missing secrets abort startup.
- Tests must never touch a real database. `server/.env` points at the **production** MongoDB: do not `require()` or run `server.js` or `scripts/` with it loaded unless that is the explicit goal.

**Client tests:**
- Vitest + React Testing Library, config in `client/vite.config.mjs` under `test`
- `src/setupTests.js` polyfills what jsdom lacks (IntersectionObserver, ResizeObserver, matchMedia) and stubs `fetch`, since components request relative paths like `/api/stories` that Node's fetch rejects

**CI** (`.github/workflows/ci.yml`): on every PR and push to main it runs server tests, client tests and the client build. Dependabot PRs go through it too: never merge one with a red check, since an incompatible major bump (Express 4→5) once took the whole backend down for three months.

## Important Notes

- **Proxy Configuration:** In development, client proxies `/api` to `http://localhost:5000` (configured in `client/vite.config.mjs`). Note `src/Api.js` targets `http://localhost:5000/api` directly in dev, so it does not depend on the proxy.
- **Session Storage:** MongoDB store (connect-mongo) for session persistence.
- **Sitemap and robots:** Served at the site root, not under `/api`: `/sitemap.xml` and `/robots.txt`. They are registered directly in `server.js` and each has its own explicit entry in `vercel.json` routes; without it the SPA catch-all would swallow them. The RSS/Atom/JSON feeds were removed in December 2026 on purpose; don't re-add them unasked.
- **Story preview / crawler pages:** `GET /api/stories/:id/preview` returns server-rendered HTML (title, description, Open Graph, JSON-LD `BlogPosting`, full text). `vercel.json` also routes `/visualizer/:id` to the same handler when the user agent is a known crawler or link-preview bot (Googlebot, Bingbot, LinkedInBot, facebookexternalhit, …); people get the React app. Keep the two in step: same text, same canonical URL. Interpolate any text field through `escapeHtml` (exported by `storyController.js`); only `story.content` (editor HTML) goes in raw.
- **Production logs:** `vercel logs -e production --since 30m` (CLI installed in `~/.local/bin`). An Atlas `querySrv ENOTFOUND` means the free cluster paused: resume it in Atlas.
- **File Structure:** Never move files between client/server without updating imports and the Vite/Vercel configs.

## Common Patterns

**Creating a New Route:**
1. Add controller method in `server/controllers/[name]Controller.js`
2. Add route in `server/routes/[name]Route.js` with appropriate middleware
3. Import and mount route in `server/server.js`
4. Call it from the client (`fetch('/api/...')` or `src/Api.js`)
5. Add React component/page that consumes the endpoint

**Adding a New Model:**
1. Create schema in `server/models/[Name].js` with Mongoose
2. Add validation rules and indexes
3. Create corresponding controller in `server/controllers/`
4. Add CRUD routes in `server/routes/`
5. Update frontend components to interact with new endpoints

**Protected Admin Features:**
- Server: wrap with `requireAuth` then `requireAdmin`
- Frontend: wrap the page with `<ProtectedRoute>` in `App.jsx`
- Check the `isAuthenticated` prop before rendering admin UI elements
