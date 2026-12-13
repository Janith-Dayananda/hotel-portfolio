# Master Project Handover Report

**Project:** Mobixa Portfolio working copy (`Hotel_Portfolio`)  
**Review date:** 9 December 2026  
**Purpose:** complete source-based discovery before future Hotel PMS work. This report is a handover, not an implementation plan for immediate code changes.

## 1. Executive conclusion

This application combines three things:

1. A Mobixa product-marketing site at `/`.
2. A limited Mobixa content-management/admin panel at `/admin`.
3. A second, older/simpler single-project case-study template at `/case-study`.

It is not a Hotel PMS, not a general multi-product portfolio platform, and not merely a static landing page. Express, MongoDB, authentication, media persistence, and admin write APIs are real backend features. However, the admin edits a predetermined Mobixa content schema and does not provide project/product creation or selection. A Hotel PMS cannot be added as a separate product through the existing admin UI.

**Recommended direction:** keep Hotel PMS isolated in a separate instance and database for near-term work, or explicitly design a multi-product schema/UI first if Mobixa and Hotel PMS must coexist. Do not overwrite Mobixa records or repoint this application to the original `hotel_pms` database.

## 2. What this system is for

README describes an animated portfolio site for a Mobixa e-commerce project with an admin panel. Actual root page copy markets Mobixa as a mobile-shop ERP with POS, IMEI stock, repairs, payroll and online shop. The site is therefore both a product showcase/marketing site and a content-managed portfolio-like presentation. The app’s target audiences are mobile-shop owners browsing the product and an administrator maintaining its public content.

Technical evidence:

- `frontend/src/App.jsx` maps `/` to `mobixa/Portfolio.jsx`, `/case-study` to `HomePage.jsx`, and fixed admin routes.
- `frontend/src/components/mobixa/portfolioData.js` contains Mobixa-specific marketing defaults, user-facing role narratives, plans, testimonials, gallery, and product stack claims.
- `backend/models/PortfolioContent.js` and `PortfolioItem.js` store the root page’s global overrides/items.
- `Project`, `Settings`, and `Media` support a separate case-study API/template, but that template has one hardcoded project slug and no project editor screen.
- `backend/routes/admin.js` uses fixed `/projects/mobixa`, `Settings.key="main"`, and nested admin routes; no multi-project CRUD exists.

The product advertised by the site (Mobixa ERP) is not the portfolio platform itself. The “Tech stack” UI content is marketing data; it must not be confused with this repository’s React/Vite/Express stack.

## 3. Architecture

```mermaid
flowchart LR
  Visitor[Anonymous visitor] --> SPA[React SPA]
  Admin[Administrator] --> SPA
  SPA -->|same-origin /api| Express[Express 5 API]
  SPA -->|development proxy :5173 to :5000| Express
  Express --> Auth[JWT cookie + requireAdmin]
  Auth --> Mongo[(MongoDB)]
  Express --> Mongo
  Express -->|server-side signed upload / verify / delete| Cloud[Cloudinary]
  Browser[Admin browser, intended Media API flow] -->|signed direct upload| Cloud
  Express -->|YouTube/Vimeo embed metadata| Video[YouTube / Vimeo]
  SPA --> Video
  GitHub[GitHub push / pull request] --> Actions[GitHub Actions build check]
  Actions -. no deploy step .-> Hosting[External host if configured]
  Vercel[vercel.json config] -. routing/build only .-> Hosting
```

The frontend and backend can be run separately in development or served from one Express process in production-style local mode. Vercel config describes static frontend plus serverless Express API. This is a hybrid deployment option, not proof that Vercel is linked or deployed.

### Main data paths

- Root Mobixa page loads bundled defaults, then `GET /api/portfolio` returns `PortfolioItem[]` and saved `PortfolioContent` sections. Stored sections replace whole default sections; any stored items for a kind replace the sample items for that kind. Data changes take effect on API fetch/reload, without rebuilding.
- `/case-study` requests `GET /api/content` and renders `Project`, `Settings`, visible `Category`, and published `Media`. DTO helpers return default Project/Settings data when records are absent; public content has a broader fallback when DB is missing/unavailable.
- Admin login uses `GET /api/auth/me` and `POST /api/auth/login`; admin pages call protected APIs with same-origin cookies.

## 4. Routes and actual features

### Public website at `/`

Sections: header/navigation, animated Mobixa hero, client-logo strip, overview/stat counters, billing illustration, features by marketing role with device selectors/screenshots, videos, pricing/currency switch/compare table, testimonials/customer voice, benefits, filtered gallery/lightbox, stack, Raxwo/about, contact/demo form, footer and floating WhatsApp/back-to-top buttons.

Admin-editable root content: brand/contact data, hero heading/intro, stats, plans, comparison, benefits, technology stack, about/values/URLs, role-feature lists; item kinds for client logos, gallery, screenshots, testimonials, feature videos, and customer voice. Navigation labels/order, many section elements, illustrations, CTA wording, and some graphics are hardcoded.

Contact form opens WhatsApp with prefilled form details; it does not write a lead to the backend. Pricing is descriptive only; no payment/subscription API exists.

### Secondary page at `/case-study`

Template sections are hero, project overview/facts, static photo strip, features, media gallery/lightbox, stack, contribution, outcomes, contact and footer. It reads `/api/content`. Contact opens `mailto:`; live URL and external links are ordinary links. Admin has no current UI route for editing Project through `/api/admin/projects/mobixa`.

### Admin UI

Sidebar: Dashboard, Website content, Activity log, Settings. Dashboard shows item counts/checklist/quick links/activity. Website content has nine structured text sections and six item types, a live-preview iframe and dirty-form warning. Settings edits global contact/social/SEO plus own-password change. Activity page searches and filters up to 200 events. Logout clears cookie. Command palette uses Ctrl/Cmd+K.

The backend additionally implements category and Media APIs, project routes and admin preview, but frontend code currently does not call those admin endpoints. There is no standalone media-library UI, project manager, customer manager, user/role manager, public registration, Hotel PMS role, or PMS endpoint.

## 5. User types and security boundary

| Type | Capabilities |
|---|---|
| Visitor | Read public content, follow links, use visual interactions, initiate WhatsApp/email handoff. |
| Admin | One permission level; all `/api/admin/*` routes guarded by `requireAdmin`. Can edit available content, settings/password, read activity. |
| Editor/media manager/superadmin/customer | No distinct type or scoped permissions in source. |

`Admin` has no role property. Email is unique. Legacy `npm run seed` can create a second distinct email; `seed:admin` added in this working copy refuses to add another admin once any exists. Thus the README’s “one admin account” is not enforced across all account-creation code. There is no public registration endpoint.

Auth details (`backend/lib/auth.js`, `jwt.js`, `routes/auth.js`): bcrypt password hash (cost 12 for newly seeded/changed credentials), HS256 signed JWT, `mobixa_admin` HttpOnly cookie, 12-hour expiry, Secure in production, SameSite Lax. Every protected request checks signature, current active Mongo admin, and tokenVersion. Changing password increments tokenVersion; logout clears cookie. Same-origin check blocks state-changing calls without matching Origin/host. Login limit is five failures within ten minutes then a fifteen-minute pause using `LoginAttempt` TTL records. Security headers are set in `backend/app.js`; API has no separate CORS configuration.

Potential concern, not a proven exploit: `clientKey()` consumes `x-forwarded-for` / `x-real-ip` without source-level proxy trust configuration. Production ingress should sanitize forwarding headers; otherwise clients may be able to vary spoofed values and weaken IP-based throttling.

## 6. Database overview

| Collection | Main use | Relationship/index notes |
|---|---|---|
| `admins` | Admin identity/hash/active/tokenVersion | Unique email |
| `projects` | One case-study body (slug mobixa) | Unique slug |
| `settings` | Global owner/contact/social/SEO | Unique key main |
| `categories` | Media categories | Unique slug, order/visibility |
| `media` | Separate case-study media and media API | `categoryId` ref Category; indexed status/order |
| `portfolioitems` | Root page media/content items | Kind index; embedded image metadata; no project or publish field |
| `portfoliocontents` | Root editable text sections | Unique key main; Mixed sections object |
| `activitylogs` | Best-effort admin actions | Indexed action and descending createdAt |
| `loginattempts` | IP/client failure buckets | Unique key, TTL expiry |

No hotel, booking, reservation, room, inventory, POS, customer, billing or PMS models exist. See the dedicated database/API document for field-level schemas and complete endpoint list.

## 7. API overview

Public: `GET /api/content`, `/api/media`, `/api/categories`, `/api/projects/mobixa`, `/api/portfolio`, `/api/portfolio/image/:id`; static `/uploads/*`.

Auth: `GET /api/auth/me`, `POST /api/auth/login`, `POST /api/auth/logout`.

Admin: `GET /api/admin/dashboard`, `/activity-logs`, `/preview`, `/projects/mobixa`, `/settings`; `PATCH /projects/mobixa`, `/settings`; `POST /password`; `/portfolio` item POST/delete and `/portfolio/content/:section` PUT/DELETE; `/media` API for external links/signed uploads/metadata/reorder/delete; `/categories` CRUD/reorder. All admin paths are protected, including endpoints not exposed by the UI.

Zod validation and `ApiError` middleware return JSON errors; typical errors include 400 invalid input, 401 missing session/invalid login, 403 same-origin rejection, 404 invalid/missing resource, 409 category still referenced, 429 login pause, 503 missing Cloudinary config, and generic 500 on unexpected failures.

## 8. Admin workflow/manual summary

1. Start app at same origin as API, open `/admin/login`, sign in.
2. Dashboard: use checklist and quick links to content tabs.
3. In Website content, edit an appropriate section; Save or Ctrl/Cmd+S; use Restore original only when wanting to delete the override; preview opens `/` in iframe.
4. Item forms add media/content directly. Images in current UI must be JPEG/PNG/WebP ≤2 MB and Cloudinary must work. Video item forms accept YouTube URLs. First user-added item of a kind replaces default samples; removal of the last item restores samples.
5. Settings changes case-study contact/social/SEO fields. Password change requires current password and a new 12+ character value.
6. Activity log can search/filter. Logout from sidebar.

No explicit publishing stage for root content/items: save is live. Media API has draft/published/hidden, but no current UI exposes those operations.

## 9. Admin initialization and current status

The legacy `npm run seed` loads `backend/.env`, creates the configured admin if that email does not exist, and seeds missing Mobixa Project, Settings and default Categories. It does not overwrite existing content/password for same admin but can create another admin under a different email. The later-added `npm run seed:admin` is the safe admin-only path in this working copy; it requires `MONGODB_URI` target and actual connection name `hotel_portfolio`, `AUTH_SECRET` >=32, valid admin email and password >=12; it hashes at bcrypt cost 12, inserts only when Admin collection has no account, and does not seed site content.

Current `.env` was inspected for **presence only**; values were not displayed. Expected config names are present (PORT, Mongo URI, auth secret, admin fields, Cloudinary individual fields and SITE_URL); optional `UPLOAD_DIR` and combined `CLOUDINARY_URL` are absent. Presence is not proof of value validity. Prior runtime actions in this conversation successfully connected to configured `hotel_portfolio`, found the admin and verified after the authorized password reset that configured password matched its bcrypt hash, account was active and a JWT session verified. This was not an HTTP/browser login walkthrough. Cloudinary credentials were not tested against Cloudinary.

With only an admin record and no PortfolioContent/PortfolioItem rows, root page still has code defaults and sample items; content editor also opens from fallback values. The case-study page has its own built-in Project/Settings DTO defaults. The dashboard has no user-added item counts and reports sample sections. Admin dashboard statistics need Mongo; no page redesign/build is needed for content API updates.

## 10. Cloudinary and media

Cloudinary is not loaded eagerly at app boot/login. Current Website content uploader uses a 2 MB in-memory server upload, byte signature validation, UUID public ID prefixed `mobixa-`, signed Cloudinary upload, returned-signature/account path/type/size verification, then Mongo metadata. Replaced/deleted Cloudinary assets are best-effort cleanup; cross-provider writes are not transactional. Public URLs may receive auto format/quality/width transformations. `Media` API separately returns signed direct-upload params and finalizes verified 10 MB image/100 MB video uploads. It supports YouTube/Vimeo external video links. Local `UPLOAD_DIR` helpers and `/uploads` serving support legacy records but current UI image flow is Cloudinary.

Environment names: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, alternative `CLOUDINARY_URL`. Missing Cloudinary prevents upload/sign/delete, not public code defaults or authentication. Existing static assets remain visible.

## 11. Technology, CI and deployment

Application technologies: Node >=20, React 18.3, React Router 7, Vite 8.4, Tailwind 3.4, Framer Motion 11, Express 5, Mongoose 8, MongoDB, Zod 4, bcryptjs, jose, Multer, dotenv, Cloudinary REST API. The Mobixa marketing stack section is not this dependency list.

Root scripts include `npm run dev`, `npm run dev:frontend`, `npm start`, `npm run build`, `npm run seed`, `npm run seed:admin`. Vite 5173 proxies `/api` and `/uploads` to port 5000. `npm start` runs Express and serves `frontend/dist` when present; default port is 5000. Use `PORT=5001 npm start` if macOS has port 5000 reserved; if using Vite dev at that point, its API proxy is still set to 5000.

GitHub Actions: push/PR → Ubuntu + Node 20 → `npm ci` → `npm run build`; no tests/deploy. `vercel.json` configures serverless API/static build routes only. Actual GitHub settings, Vercel link, secrets, hosting or auto-deployment are unverified. Local `.git` directory is absent, so history/remotes unavailable.

## 12. Hotel PMS strategy

The assumption of adding a Hotel PMS portfolio through current admin is not supported. Existing editor edits the Mobixa root page, does not offer project CRUD, and uses global content/settings/media storage. Current APIs expose only the fixed Mobixa case-study record.

| Strategy | Assessment |
|---|---|
| A. Add a separate Hotel PMS project in existing panel | Unsupported; would require multi-project UI, data scoping and APIs first. |
| B. Replace Mobixa fields through admin | Supported only for fixed sections/items; incomplete for hardcoded structure/copy/assets and would replace global Mobixa content. |
| C. Modify defaults and DB in same instance | Possible as full replacement; risks mixing/overwriting Mobixa and leaves one product. Requires careful backup/isolation. |
| D. Separate instance, database and Cloudinary | Recommended near-term isolation; reuse patterns, update code/content in dedicated copy; one product per deployment remains. |
| E. Build multi-product architecture | Correct if both products must coexist; high effort, requires project-scoped data, routing, admin selection and exhaustive authorization scoping. |

## 13. Limitations and unverified points

Confirmed: fixed Mobixa routes/global records; no CMS role system; no project CRUD UI; media and project admin APIs are not wired to frontend; lead forms do not persist; content changes do not need deployment, but hardcoded behavior/assets do; README's local upload description diverges from current cloud upload code; CI omits tests/deploy; cross-service cleanup is best effort; Vite proxy has fixed API target.

Unverified: current production hosting/deployment, actual Cloudinary account validity, end-to-end browser login/content editing, media upload through Cloudinary, actual database indexes/permissions, and external integrations. Source files and prior targeted auth evidence should not be presented as a full QA sign-off.

## 14. Provenance / modifications

**During this discovery/documentation task:** only the seven requested specialist Markdown reports plus this master Markdown report were added under `docs/`. No application source, `.env`, database records, or Cloudinary resources were changed or accessed through database/media operations in this task. Configuration was checked only for whether keys were present.

**Earlier in this same conversation, before this task:** the root `package.json` gained the `seed:admin` script; `backend/scripts/seed-admin.js` was added; `backend/scripts/seed.js` error-path text was corrected; frontend package/lock metadata was adjusted to React plugin 6; and, after the user explicitly requested a reset, the matching `hotel_portfolio` admin's bcrypt password hash was updated to the configured password and its `tokenVersion` incremented. The frontend build output was also regenerated. Thus it would be inaccurate to say no application source/build files or database record were modified across the entire conversation. No Cloudinary assets were changed in either task.

## 15. Companion reports

The specialist docs expand the details, but this report itself contains the core conclusions:

- `PROJECT_COMPLETE_ANALYSIS.md` — purpose, route/page analysis, structure, lifecycle, and implementation limits.
- `PROJECT_WORKFLOWS.md` — initial setup, visitor/admin flows, content/media lifecycle, CI/deployment diagram.
- `ADMIN_USER_MANUAL.md` — practical steps for each exposed admin screen and supported fields.
- `DATABASE_AND_API_DOCUMENTATION.md` — schemas, relationships, endpoint list, validation and status conventions.
- `CLOUDINARY_AND_MEDIA_ANALYSIS.md` — storage paths, upload/verification/delete behavior and limitations.
- `DEPLOYMENT_AND_CICD_ANALYSIS.md` — scripts, env names, GitHub workflow and Vercel config.
- `HOTEL_PORTFOLIO_ADAPTATION_STRATEGY.md` — options and recommendation for future adaptation.
