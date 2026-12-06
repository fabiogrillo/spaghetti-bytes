# 🍝 Spaghetti Bytes - Technical Blog Platform

<div align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite" alt="Vite" />
  <img src="https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express" alt="Express" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Tailwind-3-06B6D4?style=for-the-badge&logo=tailwindcss" alt="Tailwind" />
  <img src="https://img.shields.io/badge/Deployed%20on-Vercel-000000?style=for-the-badge&logo=vercel" alt="Vercel" />
</div>

<p align="center">
  <strong>Where code meets creativity - A cartoon-themed technical blog with a twist of spaghetti</strong>
</p>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [API Reference](#-api-reference)
- [Security](#-security)
- [Testing & CI](#-testing--ci)
- [Deployment](#-deployment)

## 🌟 Overview

Spaghetti Bytes is a full-stack blog that combines playful cartoon aesthetics with serious technical content. The frontend is a React single-page app built with Vite, and the backend is an Express API on MongoDB. Both deploy together on Vercel.

### 🎯 Core Philosophy
- **Approachable Technical Content**: Making complex topics digestible
- **Visual Appeal**: Cartoon-themed design that makes reading fun
- **Performance First**: Fast builds, cached responses, SEO-friendly feeds and previews

## ✨ Features

### Reading
- **Story pages** with table of contents, reading progress bar and share buttons
- **Search & tag filters** on the blog wall
- **Goals page** tracking personal milestones
- **Cartoon / Night themes**, persisted in the browser
- **Newsletter** with double opt-in and one-click unsubscribe
- **RSS, Atom and JSON feeds**, plus an XML sitemap
- **Server-rendered previews** (`/api/stories/:id/preview`) for scrapers and social cards
- **Cookie consent** banner and settings, donation button

### Writing & Admin
- **Rich text editor** (TipTap) with syntax-highlighted code blocks and images
- **Story and goal management** tables
- **Cross-posting** to Dev.to and Hashnode with a canonical link back to the blog
- **Email to subscribers** when a new story is published
- **Dashboard** with story and goal counters

## 🛠 Tech Stack

| Layer | Technologies |
|---|---|
| Frontend (`/client`) | React 18, React Router 7, Vite 8 (Rolldown), Tailwind CSS 3 + DaisyUI 4, TipTap 3, Framer Motion, react-helmet-async |
| Backend (`/server`) | Node.js 24, Express 5, Mongoose 8, Passport (local) + express-session + connect-mongo, Nodemailer, Helmet, express-rate-limit, express-validator |
| Data | MongoDB Atlas |
| Hosting | Vercel (`@vercel/node` for the API, `@vercel/static-build` for the client) |
| Tests | Vitest + Testing Library (client), `node:test` (server), GitHub Actions |

## 🏗 Project Structure

```
spaghetti-bytes/
├── client/                  # React + Vite SPA
│   ├── index.html           # Vite entry (loads src/index.jsx)
│   ├── public/              # Favicons, manifest, robots.txt
│   ├── src/
│   │   ├── Components/      # Navbar, editor, story cards, newsletter widget, ...
│   │   ├── Pages/           # Home, Blog, StoryVisualizer, Goals, admin pages, ...
│   │   ├── hooks/ utils/    # Shared logic
│   │   └── Api.js           # Axios instance
│   └── vite.config.mjs      # Build, dev proxy and Vitest config
├── server/                  # Express API
│   ├── controllers/         # Stories, goals, newsletter, analytics, feeds, sitemap
│   ├── middleware/          # Auth, validation, rate limits, cache, Mongo sanitizer
│   ├── models/              # User, Story, Goal, Newsletter, Analytics
│   ├── routes/
│   ├── scripts/             # clearSessions.js (maintenance)
│   ├── __tests__/           # node:test suites
│   └── server.js            # App entry, also the Vercel function
├── .github/workflows/ci.yml
└── vercel.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js 24
- A MongoDB database (Atlas or local)

### Setup
```bash
git clone https://github.com/fabiogrillo/spaghetti-bytes.git
cd spaghetti-bytes

npm install
cd client && npm install
cd ../server && npm install
```

Create `server/.env` (see [Environment Variables](#environment-variables)). **The server refuses to start without `MONGODB_URI` and `SESSION_SECRET`.** Use a separate development database: anything that loads `server/.env` talks to whatever database it points at.

```bash
npm run dev    # API on :5000 (nodemon) + client on :3000 (Vite, proxies /api)
```

### Scripts

| Where | Command | What it does |
|---|---|---|
| root | `npm run dev` | Server and client together |
| root | `npm run build` | Build the client into `client/build` |
| root | `npm test` | Server tests, then client tests |
| root | `npm run analyze` | Client bundle treemap |
| client | `npm start` / `npm run build` / `npm run preview` | Vite dev server / build / serve build |
| client | `npm test` | Vitest (watch mode) |
| server | `npm run dev` / `npm start` | nodemon / plain node |
| server | `npm test` | `node:test` suites (no database needed) |
| server | `node scripts/clearSessions.js` | ⚠️ Deletes **all** sessions in the configured database |

## 📡 API Reference

Base URL: `/api` (same origin as the site). Admin routes need a logged-in session with role `admin`.

### Auth
| Method | Path | Access |
|---|---|---|
| POST | `/api/login` | Public, rate-limited (5 failed attempts / 15 min) |
| POST | `/api/logout` | Session |
| GET | `/api/auth/check` | Public |

### Stories
| Method | Path | Access |
|---|---|---|
| GET | `/api/stories?page=&limit=` | Public (cached 5 min) |
| GET | `/api/stories/:id` | Public (cached 10 min) |
| GET | `/api/stories/:id/preview` | Public, server-rendered HTML |
| POST | `/api/stories/publish` | Admin |
| PUT / DELETE | `/api/stories/:id` | Admin |
| POST | `/api/stories/:id/crosspost` | Admin, body `{ "platforms": ["devto", "hashnode"] }` |

### Goals
| Method | Path | Access |
|---|---|---|
| GET | `/api/goals`, `/api/goals/:id` | Public |
| POST | `/api/goals` | Admin |
| PUT / DELETE | `/api/goals/:id` | Admin |

### Newsletter
| Method | Path | Access |
|---|---|---|
| POST | `/api/newsletter/subscribe` | Public, 3 / hour per IP |
| GET | `/api/newsletter/confirm/:token` | Public |
| GET | `/api/newsletter/unsubscribe/:token` | Public |
| POST | `/api/newsletter/unsubscribe/request` | Public |
| GET | `/api/newsletter/subscribers`, `/api/newsletter/stats` | Admin |
| DELETE | `/api/newsletter/subscribers/:id` | Admin |

### Analytics & cache
| Method | Path | Access |
|---|---|---|
| GET | `/api/analytics/quick-stats`, `/dashboard`, `/trending` | Public |
| GET | `/api/admin/cache/stats` | Admin |
| POST | `/api/admin/cache/clear` | Admin |

### Feeds & SEO (site root, not under `/api`)
`/rss.xml`, `/atom.xml`, `/feed.json`, `/sitemap.xml`, `/robots.txt`

## 🔒 Security

- **Session-only authentication**: Passport local strategy, sessions in MongoDB, `httpOnly` + `secure` + `sameSite=strict` cookies in production. There are no API tokens.
- **No fallback secrets**: missing `MONGODB_URI` or `SESSION_SECRET` aborts startup.
- **NoSQL injection**: `$`-prefixed and dotted keys are stripped from request bodies and query strings (`server/middleware/mongoSanitize.js`).
- **Rate limiting** on the whole API, login and newsletter signup.
- **Helmet** security headers with a Content Security Policy, CORS allowlist.
- **Escaping**: user-visible fields in server-rendered HTML are escaped.
- **Passwords** hashed with bcrypt and never loaded into `req.user`.

## 🧪 Testing & CI

```bash
cd server && npm test        # Loads server.js in production mode with a stubbed DB
cd client && npx vitest run  # Component smoke tests
```

GitHub Actions (`.github/workflows/ci.yml`) runs server tests, client tests and the client build on every pull request and every push to `main`, including Dependabot PRs. Do not merge a PR with a red check.

## ☁️ Deployment

The project deploys on Vercel from `main`. `vercel.json` sends `/api/*`, the feeds, `/sitemap.xml` and `/robots.txt` to `server/server.js`, `/static/*` and root assets to the client build, and everything else to `client/index.html`.

### Environment Variables

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | ✅ | MongoDB connection string |
| `SESSION_SECRET` | ✅ | Signs session cookies (`openssl rand -hex 32`) |
| `EMAIL_USER`, `EMAIL_PASS` | for email | Gmail account and app password (newsletter) |
| `EMAIL_SERVICE` | | Nodemailer service, default `gmail` |
| `ADMIN_EMAIL` | | Receives new-subscriber notifications |
| `FRONTEND_URL`, `SITE_URL` | | Public site URL for emails, feeds and canonical links |
| `DEVTO_API_KEY` | | Cross-posting to Dev.to |
| `HASHNODE_API_KEY`, `HASHNODE_PUBLICATION_ID` | | Cross-posting to Hashnode |
| `RATE_LIMIT_WHITELIST` | | Comma-separated IPs exempt from the API limiter |
| `VITE_SITE_URL`, `VITE_PAYPAL_USERNAME` | | Client build-time variables |

On MongoDB Atlas, allow `0.0.0.0/0` in Network Access, since Vercel functions have no fixed IPs. Free-tier clusters pause after long inactivity: if the API suddenly fails with `querySrv ENOTFOUND`, resume the cluster in Atlas.

## 📄 License

MIT License - feel free to use this project for your own purposes.

## 👨‍💻 Author

**Fabio Grillo**
- Website: [spaghettibytes.blog](https://spaghettibytes.blog)
- GitHub: [@fabiogrillo](https://github.com/fabiogrillo)

## 🙏 Acknowledgments

- React team for the amazing framework
- Tailwind CSS for the utility-first approach
- DaisyUI for the component library
- TipTap for the rich text editor
- All contributors and supporters

---

<p align="center">Made with ❤️ and lots of ☕ by Fabio Grillo</p>
