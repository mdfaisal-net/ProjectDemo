# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install   # install dependencies (first time)
npm start     # run the app (node server.js) — listens on PORT or 3000
```

There are no test or lint scripts.

## Architecture

This is a minimal Node.js/Express e-commerce demo with session-based auth.

**Two core files:**

- `server.js` — Express app: all routes, session middleware, `requireLogin` guard. Routes hit `db.js` directly and render EJS templates.
- `db.js` — Opens (or creates) `data.sqlite` on import, creates `users`/`products` tables if absent, and seeds one demo user (`demo` / `demo123`) and 8 products on first run. Exports the raw `better-sqlite3` `Database` instance.

**Supporting:**

- `views/` — EJS templates: `login.ejs` (auth form) and `products.ejs` (product card grid with logout).
- `public/style.css` — All styles; brand color `#2a6f2a`.

**Data flow:** `Browser → Express (server.js) → requireLogin → db.js (sync SQLite) → EJS render`

## Environment Variables

| Variable | Default | Notes |
|---|---|---|
| `PORT` | `3000` | Server listen port |
| `SESSION_SECRET` | `'local-dev-secret-change-me'` | Must be set in production |

## Notes

- `better-sqlite3` calls are synchronous throughout — intentional for this scale.
- `data.sqlite` is git-ignored; the DB is auto-created and seeded on first `npm start`.
- There is no CSRF protection on the login/logout POST routes.
- The `.codemie/` directory contains CodeMie AI assistant configs and is unrelated to the application runtime.
