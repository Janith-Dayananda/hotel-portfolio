# Project Workflows

This document describes workflows that exist in source. Unsupported workflow branches are explicitly labeled. No database or external media service was used to validate these flows during this documentation task.

## A. Initial setup and startup

1. Install backend dependencies with `npm install` at root; install frontend dependencies with `npm --prefix frontend install`.
2. Create/fill `backend/.env`. `server.js` and both seed scripts load this path. Set `MONGODB_URI` to the intended database, `AUTH_SECRET`, and first-admin variables. Cloudinary variables are needed for uploads, not login.
3. Run `npm run seed:admin` to create only the first admin without adding portfolio content. It requires the URI database path and connected database to be exactly `hotel_portfolio`; it refuses an existing different admin. This command was added in the previous task, not in this documentation task.
4. Optional legacy initialization: `npm run seed` creates the admin if that email is new, plus default `Project`, `Settings`, and categories when absent. It is not admin-only.
5. For production-style local serving, build frontend then run `npm start`; `server.js` serves `frontend/dist` and API from the same port (default 5000). For development, run `npm run dev` for API and `npm run dev:frontend` for Vite (5173, proxy to 5000). Keep two terminals open. If using a different API port, Vite's hardcoded proxy needs a corresponding change.
6. Browse to `/` or `/admin/login` on the server origin.

```mermaid
sequenceDiagram
  participant Dev as Developer
  participant Env as backend/.env
  participant Seed as seed:admin
  participant DB as MongoDB hotel_portfolio
  participant API as Express
  participant UI as Vite/static frontend
  Dev->>Env: Configure URI, secret and admin credentials
  Dev->>Seed: npm run seed:admin
  Seed->>DB: Verify target and create Admin if none exists
  Dev->>API: npm start (or npm run dev)
  API->>DB: Connect using MONGODB_URI
  Dev->>UI: Open /admin/login
```

## B. Admin daily workflow

1. Login page requests `/api/auth/me`; if not signed in it presents email/password inputs.
2. Login POST validates origin and body, checks rate limit, loads the account and compares bcrypt hash. A successful login issues an HTTP-only JWT cookie and records activity.
3. `AdminLayout` repeats `/api/auth/me`; absent/invalid session redirects to `/admin/login`.
4. Dashboard loads item/content data and stats/activity endpoints. Sidebar opens Website content, Activity log, Settings. `Ctrl/Cmd+K` opens command palette.
5. Website content editor loads existing values first, uses defaults only for missing sections, warns before leaving dirty state, and saves each section or item directly to API. Save is immediately reflected on next public data fetch; no publish button for these items.
6. Live preview opens `/` in an iframe, mobile/desktop sizing options, and refreshes when editor version changes.
7. Settings saves contact/social/SEO fields; password form requires current password and 12+ character new password.
8. Logout calls `/api/auth/logout`, clears cookie and redirects to login.

```mermaid
sequenceDiagram
  actor Admin
  participant Browser
  participant API as Express API
  participant DB as MongoDB
  Admin->>Browser: Enter email/password
  Browser->>API: POST /api/auth/login + Origin
  API->>DB: Load Admin and recent LoginAttempt
  API->>API: bcrypt compare; sign JWT on success
  API-->>Browser: Set HttpOnly mobixa_admin cookie
  Browser->>API: GET /api/auth/me with cookie
  API->>DB: Check admin active and tokenVersion
  API-->>Browser: Admin identity
  Browser->>API: Protected content request
  API->>API: requireAdmin + same-origin guard
  API->>DB: Read/write selected content model
  API-->>Browser: JSON; activity logging best effort
  Admin->>Browser: Sign out
  Browser->>API: POST /api/auth/logout
  API-->>Browser: Clear cookie
```

## C. Visitor workflow

1. Visitor opens `/`; React displays built-in Mobixa page data and requests `/api/portfolio` for database overrides/items.
2. Visitor uses anchor navigation, rotating feature and stat animations, roles/device tabs, pricing currency switch, gallery filters/lightbox, and external site/contact links.
3. Demo form validates browser fields, opens WhatsApp with a prefilled message, and displays thank-you state. The server does not receive or persist the lead.
4. On `/case-study`, frontend requests `/api/content`, then renders Project/Settings and published media. Contact form uses `mailto:`; live URL and social links are external.

```mermaid
sequenceDiagram
  actor Visitor
  participant SPA as React SPA
  participant API as Express
  participant DB as MongoDB
  Visitor->>SPA: GET /
  SPA->>SPA: Render Mobixa code defaults
  SPA->>API: GET /api/portfolio
  API->>DB: Read PortfolioItem and PortfolioContent (if configured)
  API-->>SPA: Items and section overrides or empty data
  SPA->>SPA: Replace sample data by saved sections/kinds
  Visitor->>SPA: Submit demo request
  SPA->>Visitor: Open WhatsApp with message text; no server lead record
```

## D. Content update and publication

For text content, admin `PUT /api/admin/portfolio/content/:section` validates with section schema and upserts a field in `PortfolioContent(key="main")`. Public root fetch reads that document. `DELETE` unsets one section to restore code default. There is no explicit publish/draft stage.

For testimonial/client/gallery/video/screen items, admin POST writes a `PortfolioItem`; it appears immediately. Deletion removes DB record and can trigger Cloudinary cleanup. The last removal restores sample fallback list. This immediate DB-backed content update does not require rebuild/redeploy.

The separate `Media` model does support draft/published/hidden status and public `/api/content` returns published only, but its matching admin API has no current frontend page/caller. Therefore an exposed UI publish workflow is not implemented in this checkout.

## E. Media workflow

### Current admin UI (PortfolioItem path)

For client logos, gallery images, or device screenshots, select/drop a JPG/PNG/WebP (up to 2 MB). Browser posts multipart form to `/api/admin/portfolio`. Multer buffers one file; server inspects magic bytes, creates a Mobixa-prefixed UUID public ID, uploads image to Cloudinary, writes URL/public ID metadata to `PortfolioItem`, and returns DTO. It appears live immediately. Current form does not edit an existing item; it can add and remove. Uploaded screen for same title/device replaces old DB row and attempts to delete its Cloudinary asset.

### API-only Media model path

`/api/admin/media` supports YouTube/Vimeo links and signed Cloudinary upload workflow with larger limits. It has categories, display ordering, featured selection, draft/published/hidden states, alt text, and deletion. No current frontend code calls these admin media endpoints, so these actions require a client/API caller not present in the provided UI.

## F. Project management workflow

**Unsupported as a portfolio-management workflow.** There is a fixed `GET/PATCH /api/admin/projects/mobixa` pair that reads/updates one Project document. The current admin screens do not call it. No create/list/duplicate/delete/activate/publish project routes, project selector, or per-project path exists. Do not interpret this pair as multi-product management.

## G. Development to deployment

```mermaid
flowchart LR
  Code[Source change] --> Push[Git push or pull request]
  Push --> CI[GitHub Actions: npm ci then npm run build]
  CI --> Result[Build check only]
  Push -. no workflow deploy step .-> Host[External hosting integration, if separately configured]
  Vercel[vercel.json build/routing config] -. config only .-> Host
```

The source workflow runs on push and pull request. It does not run test scripts or deploy. `vercel.json` describes Vercel static/API routing, but an actual Vercel project, environment variables, domain, and auto-deploy integration are external state and were not verified.

## Unsupported requested workflows

- Creating/deleting/duplicating multiple portfolio projects: not implemented.
- Customer registration/authentication, sales, inventory, bookings, or Hotel PMS operations: not implemented here.
- Capturing demo leads in a database or CRM: not implemented; external WhatsApp/mail hand-off only.
- Separate CMS navigation/menus and per-page publishing: not implemented.
- Admin UI for the `Media` model APIs and `Project` endpoints: not wired in current frontend.
