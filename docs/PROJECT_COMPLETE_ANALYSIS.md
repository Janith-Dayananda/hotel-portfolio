# Complete Project Analysis

**Scope:** source-code discovery of the Mobixa portfolio working copy. This is not the Hotel PMS implementation. Reviewed on 9 December 2026. Findings are classified as **implemented**, **partially implemented**, **configured but not verified**, **placeholder/default**, or **not implemented**. Code evidence takes priority over the README where they differ.

## Executive findings

This repository combines a Mobixa product-marketing website, a small content-management API/admin panel, and a secondary project case-study page. It is not a Hotel PMS and is not a general multi-product portfolio CMS. Most content is hardcoded for Mobixa; the admin can edit a defined set of Mobixa marketing sections and create a limited set of content items.

The root route `/` renders the Mobixa marketing experience from `frontend/src/components/mobixa/Portfolio.jsx`. `/case-study` renders a separate case-study template from `frontend/src/components/portfolio/PortfolioPage.jsx`. The admin is at `/admin` and the login screen at `/admin/login`. The current server-side model/API is single-project oriented (`slug: "mobixa"`, `key: "main"`, and endpoints containing `mobixa`). There is no project selector, project CRUD UI, per-project tenant key, or hotel/PMS business API.

## Purpose and users

### Business description

The system lets an administrator maintain selected marketing content, testimonials, client logos, gallery images, screenshots, and video items for Mobixa, then presents that information to anonymous visitors. It also contains a project case-study template for describing one project. The Mobixa marketing page advertises a mobile-shop ERP; that ERP is the product being marketed, not a backend product implemented in this repository.

### Technical description

It is a React/Vite single-page frontend plus an Express 5/Mongoose API, deployable together on a conventional Node server or as Vercel static output plus serverless API. MongoDB stores admin, content, media, settings, categories, and logs. Cloudinary integration supports media upload/delivery and cleanup. YouTube/Vimeo URLs are embedded for external video.

### User and permission matrix

| User | Access | Implemented permissions |
|---|---|---|
| Anonymous visitor | `/`, `/case-study`, public `/api/*` | Read public content; use section navigation, gallery/lightbox, links, and contact actions. No account. |
| Administrator | `/admin/login`, then `/admin/*` | All admin routes share one `requireAdmin` gate. Edit website content, manage content items, change settings/password, inspect activity, log out. |
| Super administrator / editor / media manager | None as distinct roles | No role field, permission matrix, or role-aware authorization. |
| Customer / hotel staff | None | No customer accounts, PMS users, booking, property, room, payment, or operations APIs. |

The `Admin` schema has no role field. Email is unique, and legacy `npm run seed` can create another distinct email; therefore multiple admin documents are structurally possible, despite README language saying “one admin account.” Every admin currently receives the same rights. The later-added `npm run seed:admin` only initializes the first configured admin and refuses to add another.

## Repository map

```text
.
├── server.js                         Express entry point; loads backend/.env; serves dist when present
├── package.json / package-lock.json  Backend scripts and dependencies
├── backend/
│   ├── app.js                        HTTP middleware and route mounting
│   ├── models/                       Admin, Project, Settings, Category, Media, PortfolioItem,
│   │                                 PortfolioContent, ActivityLog, LoginAttempt
│   ├── routes/                       Public, auth, admin, category, media, portfolio APIs
│   ├── lib/                          DB/auth/JWT, validators, DTOs, content, Cloudinary, storage
│   ├── scripts/                      seed.js (admin + defaults), seed-admin.js (admin only)
│   └── .env.example                  Safe configuration template; real .env is secret
├── frontend/
│   ├── src/App.jsx                   Client routes: marketing, case-study, admin
│   ├── src/components/mobixa/        Mobixa-only page and editable content provider
│   ├── src/components/portfolio/     Reusable-looking case-study sections
│   ├── src/components/admin/         Admin UI components and editors
│   ├── src/pages/                    Home/case-study/admin page wrappers
│   ├── public/                       Bundled logos, photos, screenshots and placeholders
│   ├── vite.config.js                Vite port 5173 and API proxy to port 5000
│   └── package.json / package-lock   React/Vite frontend dependencies
├── .github/workflows/ci.yml          Push/PR build workflow
├── vercel.json                       Static build plus serverless API route map
├── docs/                             Repository access guidance and this analysis
└── frontend/dist/                    Generated build output; excluded from source analysis
```

`node_modules`, generated `dist`, local `.env`, and uploads are excluded from this source tree summary. There is no local `.git` directory in this working copy, so branch history, remotes, and branch protections cannot be verified here. `.github/workflows/ci.yml` is present.

### Important source file responsibilities

| File | Important exports/functions | Used by |
|---|---|---|
| `server.js` | Loads `backend/.env`; imports app/DB; serves `frontend/dist`; starts listener | Local run and Vercel function export |
| `backend/app.js` | Builds Express middleware/security headers and mounts route groups | `server.js` |
| `backend/lib/db.js` | `hasDb()`, cached `connectDb()` | Auth, public content and admin handlers |
| `backend/lib/content.js` | `getPublicContent()` with fallback bundle | Public content API and admin preview API |
| `backend/lib/auth.js`, `jwt.js` | Cookie parsing, same-origin guard, `requireAdmin`, sign/verify session | Auth and protected routes |
| `backend/lib/validators.js` | Zod schemas for auth/project/settings/media/category | Route handlers |
| `backend/lib/cloudinary.js` | Sign parameters, validate responses, upload/delete assets | Portfolio and Media routes |
| `backend/routes/auth.js` | `/me`, login, logout handlers | Login form, route gates and AdminShell |
| `backend/routes/admin.js` | Dashboard/activity/preview/fixed project/settings/password; mounts subrouters | Admin API |
| `backend/routes/portfolio.js` | Public portfolio read; admin item/content save/reset/delete | `PortfolioProvider`, `ItemsPanel`, `ContentEditor` |
| `backend/routes/media.js`, `categories.js` | Separate Media/Category API | No current frontend callers found |
| `backend/scripts/seed.js`, `seed-admin.js` | Full default initialization / admin-only first account | Root npm scripts |
| `frontend/src/App.jsx` | Client route table and admin composition | React root |
| `frontend/src/components/mobixa/Portfolio.jsx` | Root Mobixa marketing page and interactions | `/` and section aliases |
| `frontend/src/components/mobixa/portfolioData.js` | Bundled Mobixa content defaults | Public page and editor fallbacks |
| `frontend/src/components/mobixa/adminTools.jsx` | `PortfolioProvider`, `useKind`, `useSection`, `useBrand`, `useShotSrcs` | Root page and Website content UI |
| `frontend/src/components/admin/ContentEditor.jsx` | Section schemas, edit/save/reset/dirty warnings | `/admin/portfolio` |
| `frontend/src/components/admin/ItemsPanel.jsx` | Add/delete forms for six item kinds | `/admin/portfolio` |
| `frontend/src/components/portfolio/PortfolioPage.jsx` | Case-study page sections | `/case-study` |
| `frontend/vite.config.js` | Vite alias, port, API/upload proxy | Frontend development |
| `.github/workflows/ci.yml`, `vercel.json` | CI build and Vercel build/routing configuration | GitHub Actions / possible Vercel |

## Routes and public pages

| URL | Component | Data source | Status |
|---|---|---|---|
| `/` and known section aliases | `mobixa/Portfolio.jsx` | `PortfolioProvider` → `GET /api/portfolio`; bundled `portfolioData.js` when DB items/content are absent | Implemented, Mobixa-specific |
| `/case-study` | `pages/HomePage.jsx` → `PortfolioPage` | `GET /api/content` → `Project`, `Settings`, `Category`, published `Media`; backend defaults when records are missing | Implemented as one case-study template |
| `/admin/login` | `pages/admin/LoginPage.jsx` | `GET /api/auth/me`, then `POST /api/auth/login` | Implemented |
| `/admin` | Dashboard | `GET /api/portfolio` and `GET /api/admin/dashboard` | Implemented |
| `/admin/portfolio` | Website content editor | `GET /api/portfolio`; writes `PortfolioContent` and `PortfolioItem` | Implemented for the fixed Mobixa content model |
| `/admin/settings` | Settings and password form | `/api/admin/settings`, `/api/admin/password` | Implemented; settings page describes case-study metadata |
| `/admin/activity` | Activity viewer | `GET /api/admin/activity-logs` | Implemented |

The router is in `frontend/src/App.jsx`; UI navigation is in `frontend/src/components/admin/AdminShell.jsx`. There is no admin route for project selection, hotel management, or a separate media library page.

### Public content sections and interactions

The root Mobixa page (`mobixa/Portfolio.jsx`) renders:

| Section | What visitors see/do | Content source and editability |
|---|---|---|
| Header/navigation | Anchor links to overview, features, customers, videos, pricing, feedback, gallery, stack, about, contact; responsive menu; CTA to contact; active section tracking and scroll progress | `NAV` and labels are code constants; not admin-editable |
| Hero | Brand, animated headline, rotating “built for” labels, PC/mobile mockups, demo and feature CTAs | Hero headline/subtext editable via `hero`; rotating labels, CTA labels, mock layout, sample sales amount are hardcoded; screenshots use uploaded items first then public assets/placeholders |
| Clients | Marquee of logos | Uses all added `client` items if any; otherwise bundled sample client list/assets |
| Overview | Stats counters and three-step billing illustration | Stats editable; steps and invoice preview are hardcoded illustrations, not a working POS |
| Features by role | Role tabs, feature descriptions, PC/tablet/mobile selector and screenshots | `roles` content editable; role meaning is marketing copy, not authorization. Screens are `PortfolioItem` items or static files/placeholders |
| Videos | Mobixa demo/feature videos | Added `video` items replace built-in samples; YouTube IDs/links are presentation content |
| Pricing | LKR/USDT currency switch, cards, plan comparison | `plans` and `compare` editable. CTA links to contact; no payment/subscription API |
| Feedback | Testimonials and customer-voice clips | Added `testimonial`/`voice` items replace defaults per kind |
| Why Mobixa | Benefit cards | `why` editable |
| Gallery | All/system/shop filters and zoom dialog | Added `gallery` items replace bundled gallery; click opens a modal; Escape closes |
| Technology stack | Groups of product/advertised technologies | `stack` editable; it describes Mobixa product claims, not necessarily this portfolio app's stack |
| About | Company, values, linked websites and screenshots | `about` editable for text/values/URLs; Raxwo screenshot paths are code-derived assets |
| Contact/demo | WhatsApp, email, address, lead form | Brand fields editable. Form opens `wa.me` with filled message in a new tab; no lead is sent to/stored by this backend. Also a floating WhatsApp and back-to-top action |
| Footer | Copyright/company, navigation, contacts, admin-login link | Some brand fields editable; structure and nav static |

Other interaction: Framer Motion reveal/hover/tilt/counter animations, reduced-motion handling, mobile menu, role and device tabs, pricing currency control, gallery category filter/lightbox, keyboard Escape behavior, static case-study gallery lightbox with arrows/swipes, and case-study contact form that opens the visitor's email client. The `/case-study` navbar anchors to project sections and opens `liveUrl`; its contact form is `mailto:` and is not persisted.

The case-study page sections (`portfolio/PortfolioPage.jsx`) are hero, overview, fixed photo strip, project features, media gallery, technology stack, developer contribution, outcomes, contact, and footer. These consume `Project` and `Settings` DTOs plus visible categories/published media. The `Project` API exists but is not called by the current admin UI.

## Admin capability boundaries

The sidebar has Dashboard, Website content, Activity log, and Settings. Website content has nine text/data sections (`brand`, `hero`, `stats`, `plans`, `compare`, `why`, `stack`, `about`, `roles`) plus six kinds of item (`client`, `gallery`, `screen`, `testimonial`, `video`, `voice`). Content-editor saves are immediate database writes; item adds are immediately live. There is no separate draft/publish state for these `PortfolioItem` items.

The backend also has `/api/admin/media`, `/api/admin/categories`, `/api/admin/projects/mobixa`, and `/api/admin/preview` APIs, but a search of frontend sources found no current UI caller for those admin endpoints. Treat them as API surface without an exposed admin workflow, not as a working media library/project-management screen. The existing admin content editor's screenshot/gallery upload path is `/api/admin/portfolio`.

### Feature inventory

| ID | Module / feature | User and function | CRUD/actions | Frontend / backend / data / external service | Status |
|---|---|---|---|---|---|
| F01 | Public Mobixa site | Visitor reads page and interacts with sections | Read | `mobixa/Portfolio.jsx`; `/api/portfolio`; PortfolioContent/PortfolioItem; Cloudinary delivery, WhatsApp links | Implemented, Mobixa-specific |
| F02 | Public case study | Visitor reads one case study | Read | `HomePage`, `PortfolioPage`; `/api/content`; Project/Settings/Media | Implemented, fixed template |
| F03 | Admin login/session | Admin authenticates and maintains session | Login/logout/read session | `LoginForm`; auth routes; Admin/LoginAttempt/ActivityLog | Implemented; no browser E2E in this analysis |
| F04 | Dashboard/checklist | Admin sees content counts and recent actions | Read | `DashboardPage`; `/api/portfolio`, `/api/admin/dashboard`; MongoDB | Implemented |
| F05 | Root text CMS | Edit brand, hero, stats, plans, comparison, benefits, stack, about, roles | Read/update/reset | `ContentEditor`; portfolio content routes; PortfolioContent | Implemented for fixed schemas |
| F06 | Root content items | Add/remove logos, gallery, screenshots, testimonials, videos, voice videos | Create/delete | `ItemsPanel`; `/api/admin/portfolio`; PortfolioItem; Cloudinary for images | Implemented; immediately live, no draft state |
| F07 | Media categories/status | Manage category and Media records | CRUD/reorder/publish/hide | `media.js`, `categories.js`; Media/Category | Backend exists; current UI caller not found |
| F08 | Signed direct Media upload | Sign/finalize image/video upload | Create/finalize/delete | Media API, Cloudinary helper, Mongo and Cloudinary | Backend exists; no current frontend caller |
| F09 | Settings/SEO | Change contact/social/SEO for case-study | Read/update | SettingsForm; admin settings API; Settings | Implemented; root Mobixa uses separate brand data |
| F10 | Password change | Admin changes own credential | Update | SettingsForm; `/api/admin/password`; Admin | Implemented; current password required, other sessions invalidated |
| F11 | Activity viewer | Admin searches/filters logs | Read/filter | ActivityView; activity API; ActivityLog | Implemented; latest 200 |
| F12 | Project edit | Update one fixed case study | Read/update | `/api/admin/projects/mobixa`; Project | API only; no current UI caller |
| F13 | Demo inquiry | Visitor fills form, opens WhatsApp | External handoff | Mobixa Contact; no backend/database | Partial; no server lead storage |
| F14 | Case-study contact | Visitor fills form, opens mail client | External handoff | portfolio Contact; no backend/database | Partial; no server lead storage |
| F15 | Multi-product management | Create/select products/projects | None | No scoped model/selector/routes | Missing |
| F16 | Hotel PMS operations | Rooms/bookings/guests/payments | None | No corresponding models/routes/pages | Missing |
| F17 | Admin roles/user manager | Create editors/managers and scope access | None | Admin has no role; no registration/manager | Missing |
| F18 | CI | Build on push/PR | Build check | GitHub Actions workflow | Implemented; no tests/deployment stage |
| F19 | Hosting | Deploy static+API to Vercel | Build/routing config | `vercel.json` | Partially configured in repo; external project unverified |

The table distinguishes backend endpoint existence from actual UI accessibility.

### Product/portfolio cardinality

| Question | Source-based conclusion |
|---|---|
| Create/list/delete/duplicate/publish multiple projects? | No UI/API workflow. One fixed `/projects/mobixa` endpoint pair only reads/patches a single record. |
| Dynamic per-project paths? | No. `/case-study` is a fixed route; API path includes `mobixa`. |
| Project-specific settings/media/content? | No. `Settings.key="main"`, `PortfolioContent.key="main"`, global item/media/category collections, no project reference. |
| Can Mobixa and Hotel PMS coexist as separate projects? | Not through existing admin. Requires architecture/UI/data-model changes or a second independent deployment/database. |
| Can admins change Mobixa content without code? | Yes for the defined fields and item types. No for component structure, nav labels/order, all CTA behavior, many visual constants, brand images/asset naming, and hardcoded sections. |

`Project.slug` being unique does not make the application multi-product: the route and editor logic still hardcode `mobixa`, data is read from one fixed slug, and there is no project selection or project ID relationship on content/media.

## Content lifecycle and fallback rules

1. React loads bundled defaults from `frontend/src/components/mobixa/portfolioData.js` immediately.
2. `PortfolioProvider` requests `/api/portfolio`, which returns `PortfolioItem[]` and `PortfolioContent.sections` for `key:"main"`.
3. `useSection(name, fallback)` uses a stored whole section when present; otherwise the frontend fallback constant is used. `useBrand` overlays stored brand fields on the `BRAND` constant.
4. For each item kind, the first database item of that kind replaces the entire sample list for that kind; it is not merged item-by-item. Removing the last DB item makes the sample list reappear.
5. Saving `PortfolioContent` uses `PUT /api/admin/portfolio/content/:section`; resetting unsets that single section so its frontend default returns. Public page sees saved data after reload/provider fetch, no rebuild/deploy required.
6. `PortfolioItem` additions are inserted and immediately used; deletion removes the DB row and, for Cloudinary images, attempts asset deletion. No draft/publish workflow exists for this model.
7. Separately, `/case-study` calls `/api/content`; `getPublicContent` reads fixed project/settings, visible categories, and only `Media.status="published"`. Missing records map to built-in `DEFAULT_PROJECT`/`DEFAULT_SETTINGS`; if no categories and no project, default categories are used. With database unavailable, it returns the fallback bundle.

With only an admin record, the root Mobixa page can still show its built-in sample content. The admin dashboard has no user-authored item content and its checklist prompts for additions. The standalone case-study project/settings endpoints return built-in defaults if records are absent. Dashboard statistics and activity require MongoDB but return empty counts/lists when the collections exist and are empty. `npm run seed:admin` does not seed the case-study project/settings/categories; legacy `npm run seed` does.

## Database and integrations at a glance

MongoDB models: `Admin`, `Project`, `Settings`, `Category`, `Media`, `PortfolioItem`, `PortfolioContent`, `ActivityLog`, `LoginAttempt`. `Media.categoryId` references `Category`; other content is keyed by fixed slug/key or stands alone. See `DATABASE_AND_API_DOCUMENTATION.md`.

Cloudinary is optional for login and public reading, but required for current admin image uploads and the separate media file-upload API. `PortfolioItem` images are uploaded through the backend; `/api/admin/media` exposes a direct signed-upload/finalize API. Current frontend does not call that media API. External YouTube/Vimeo media does not require Cloudinary. See `CLOUDINARY_AND_MEDIA_ANALYSIS.md`.

## Technology and deployment summary

| Area | Declared/locked technology | Role |
|---|---|---|
| Runtime | Node.js `>=20`; CI uses Node 20 | Backend and scripts |
| Frontend | React 18.3.1, React Router 7.18.7, Vite 8.4.2, `@vitejs/plugin-react` 6.3.1 | SPA, routes, development/build |
| UI | Tailwind 3.4.19, Framer Motion 11.18.2, dnd-kit core/sortable/utilities | CSS/utilities, animation; drag/drop packages are declared (not evidence of every UI using drag-drop) |
| Backend | Express 5.3.0, Mongoose 8.24.13, Zod 4.6.7, bcryptjs 2.4.3, jose 5.10.0, Multer 2.5.0, dotenv 16.x | HTTP, MongoDB, validation, password/JWT, upload parsing, config |
| Media | Cloudinary REST API via `fetch`/signed params; YouTube/Vimeo embeds | Upload/delivery/deletion or external video |
| CI | GitHub Actions, checkout/setup-node actions | CI build only on push and pull request |
| Hosting config | `vercel.json`, `@vercel/node`, `@vercel/static-build` | Vercel routing/build configured in repo; actual project/deploy linkage is external and unverified |

Actual app tech differs from the advertised Mobixa product stack text in `portfolioData.js` (which includes React 19/Next.js 15, among other claims); those are marketing content, not dependencies of this repository.

## Current status and evidence limits

- **Source-confirmed:** single-project/Mobixa-specific UI and route; APIs, schemas, defaults, auth, uploads, and CI described above.
- **Prior runtime evidence from the previous interaction:** the configured `hotel_portfolio` connection was used by the admin initializer; it found the configured admin. The requested password reset was then applied to that configured admin, and a read-only verification confirmed the configured password matches the stored bcrypt hash, the account is active, and a signed session verifies. These actions occurred before this documentation task.
- **During this discovery task:** configuration was checked for variable presence only; no secret values were printed. No DB reads/writes, seed commands, test commands, source changes, or Cloudinary calls were performed.
- **Cloudinary:** environment key presence was checked only; no upload/signature/delete request was sent to Cloudinary. Actual account connectivity remains unverified.
- **Browser workflows:** not tested in this discovery. The prior attempt to start a persistent server in the agent environment did not leave a running server; the user's own terminal can run it.
- **CI/deployment:** workflow and deployment config were read, but no GitHub/Vercel account state is available. Do not infer deployed status.

## Confirmed limitations / technical debt

1. Product content and paths are fixed around Mobixa; not multi-tenant.
2. Admin has no roles and no self-service account creation; legacy seed behavior is broader than the README's one-admin description.
3. Project and Media admin APIs are not wired to current admin UI; case-study content is effectively not editable from the provided interface.
4. Contact forms hand off to WhatsApp/mail clients; leads are not recorded server-side.
5. A number of root-page navigation, section structure, illustrations, and visual details are hardcoded; only defined data sections/items are configurable.
6. Some repository docs describe local uploads/draft/publish behavior that does not match the current `PortfolioItem` Cloudinary upload flow. Read route/UI source as the authority.
7. `npm run build` runs `npm install` in frontend rather than a reproducible `npm ci`; CI does not run tests.
8. Vite's development proxy is pinned to API port 5000; if backend is started on another port, frontend dev proxy also needs an adjustment. `PORT` can change the API port, but Vite proxy target is hardcoded.
9. No database transactions are used for cross-service Cloudinary/MongoDB operations; cleanup is compensating/best effort and can leave an orphaned Cloudinary asset.
10. Potential rate-limit concern: `clientKey()` trusts `x-forwarded-for`/`x-real-ip`; deployment must ensure incoming forwarding headers are overwritten by a trusted proxy. No source-level `trust proxy` setup is present.

The project operator confirms authorization for private repository integration and production hosting. Third-party dependencies, fonts, photography, online services, and CMS-submitted media remain subject to their own license, service, attribution, and consent requirements.
