# Database and API Documentation

This describes schemas and handlers visible in source. No real database documents or secrets are included. MongoDB collection names below are Mongoose's default pluralized names; the model files do not override collection names.

## Database model/data dictionary

| Model / collection | Fields and constraints | Purpose / relationships |
|---|---|---|
| `Admin` / `admins` | `name` string required/trimmed; `email` required, lowercase, trimmed, unique; `passwordHash` required; `isActive` boolean default true; `tokenVersion` number default 0; timestamps | Login identity. No role/permission field. Password is bcrypt hash. Unique email index. |
| `Project` / `projects` | `slug` required/unique/default `mobixa`; required trimmed `title`; `subtitle`, `eyebrow`, `summary`, `overviewHeading`, `overview`, `liveUrl`; `facts[{label,value}]`, `features[{title,description}]`, `technologies[{name,category}]`, `responsibilities[]`, `outcomes[{title,description}]`; timestamps | One case-study record is addressed by fixed slug `mobixa`. Embedded arrays; no separate projects-to-media relationship. |
| `Settings` / `settings` | `key` required/unique/default `main`; `ownerName`, `contactEmail`; `socialLinks[{label,url}]`; `seoTitle`, `seoDescription`; timestamps | Global case-study contact/social/SEO data. One fixed key in routes. |
| `Category` / `categories` | required trimmed `name`; required unique `slug`; `displayOrder` number default 0; `isVisible` default true; timestamps | Categories for the separate `Media` model. `slug` unique; display order and visible flag. |
| `Media` / `media` | required `title`, `type` enum image/video, `source` enum local/cloudinary/youtube/vimeo, `url`; caption/altText/externalId/fileName/cloudinary IDs/thumbnail defaults; `categoryId` ObjectId ref Category nullable; `displayOrder` indexed; `isFeatured`; `status` enum draft/published/hidden indexed; bytes; timestamps | Case-study gallery media and backend media API. Category reference. Public API returns published rows, admin preview includes drafts. |
| `PortfolioItem` / `portfolioitems` | indexed required `kind` enum client/gallery/testimonial/video/voice/screen; optional title/name/shop/text/rating/device/galleryType/youtube/steps; embedded image fields `data`, `contentType`, `url`, `publicId`, `resourceType`; `displayOrder`; timestamps | Root Mobixa page added items. No status/project reference. New image upload path writes Cloudinary URL metadata; legacy Buffer fields still supported. |
| `PortfolioContent` / `portfoliocontents` | unique required `key`; `sections` Mixed default `{}`; timestamps; minimize false | Root Mobixa text/data overrides. Routes use only `key:"main"`, with section-name subdocuments. |
| `ActivityLog` / `activitylogs` | `adminEmail`, required indexed `action`, `resourceType`, `resourceId`, `detail`; timestamps with createdAt only; descending createdAt index | Best-effort audit records. No foreign-key ref to Admin. Detail is truncated to 240 chars by helper. |
| `LoginAttempt` / `loginattempts` | required unique `key`; count/windowStart/blockedUntil; required `expiresAt` with TTL index | Per-client login failure state; MongoDB TTL removes expired rows. |

Mongoose timestamps apply to all except `LoginAttempt` (no timestamps). Embedded Project arrays set `_id:false`. Category reference is the only explicit cross-model reference. Mongoose creates collections/indexes according to model usage; actual index application depends on MongoDB privileges/config and was not independently checked during this task.

### Entity relationship diagram

```mermaid
erDiagram
  ADMIN ||--o{ ACTIVITY_LOG : "email recorded as text, not FK"
  CATEGORY ||--o{ MEDIA : "Media.categoryId"
  PROJECT {
    string slug UK
    string title
    array facts
    array features
    array technologies
  }
  SETTINGS {
    string key UK
    string contactEmail
    array socialLinks
  }
  PORTFOLIO_CONTENT {
    string key UK
    mixed sections
  }
  PORTFOLIO_ITEM {
    string kind
    mixed image
  }
  LOGIN_ATTEMPT {
    string key UK
    date expiresAt TTL
  }
  CATEGORY ||--o{ MEDIA : "optional category"
```

`Admin` and `ActivityLog` are not joined by ObjectId; log stores email. `Project`, `Settings`, `PortfolioContent`, `PortfolioItem`, and categories are effectively global/single-tenant. No property/hotel/customer/order models exist.

## API conventions

- Express application is mounted in `backend/app.js`. JSON body limit: 200 KB. Error middleware returns `{error}`. Zod invalid body is 400; `ApiError` carries explicit status; unexpected failures return generic 500 and are logged server-side.
- Admin mutations are behind `requireAdmin` in `backend/routes/admin.js`, which invokes same-origin checking and then validates the cookie/session against current MongoDB Admin record.
- API route prefix is `/api`; nested relative paths below include it.
- JSON examples are intentionally sanitized and illustrative. IDs are placeholders.

## Public API

| Method/path | Handler and response | DB/service and notes |
|---|---|---|
| `GET /api/content` | `getPublicContent()` → `{project,settings,categories,media,usingDefaults}` | Project/Settings/visible Category/published Media. Returns defaults on no DB or failed connection. Used by `/case-study`. |
| `GET /api/media` | `{media}` | Same content bundle, published media only. |
| `GET /api/categories` | `{categories}` | Same content bundle; category fallback rules apply. |
| `GET /api/projects/mobixa` | `{project,settings}` | Alias over public content, fixed project. |
| `GET /api/portfolio` | `{items,content}` | Public part of `routes/portfolio.js`; if no DB/error returns empty values for frontend fallback. Uses `PortfolioItem` and `PortfolioContent`. |
| `GET /api/portfolio/image/:id` | Image bytes and content type | Legacy MongoDB image Buffer lookup. Requires valid ObjectId. |
| `GET /uploads/*` | Static file | `UPLOAD_DIR`; legacy/local media assets only. |

Example: `GET /api/content` returns an object shaped like `{"project":{"title":"…","features":[]},"settings":{"seoTitle":"…"},"categories":[],"media":[],"usingDefaults":true}`; the actual content is not copied here.

## Authentication API

| Method/path | Auth | Request/response | Behavior/statuses |
|---|---|---|---|
| `GET /api/auth/me` | No | `{dbReady:boolean,admin:null|{id,email,name}}` | Checks configured DB state; valid cookie returns current admin, otherwise null. |
| `POST /api/auth/login` | No; same-origin required | `{email,password}` → `{ok:true}` + cookie | Email normalized/validated; bcrypt. 400 schema, 401 invalid, 429 rate-limited, 403 origin mismatch, unexpected DB error 500. Failed logins recorded. |
| `POST /api/auth/logout` | No session required; same-origin required | empty JSON → `{ok:true}` + cleared cookie | Logs logout if current session resolves; clears session cookie. |

Login schema: email must be valid, password 1–200 chars. Failed login counter: five failures in a ten-minute window causes a 15-minute pause; attempt data expires by TTL. A dummy bcrypt hash is compared for unknown users to reduce account enumeration timing.

## Admin API

All `/api/admin/*` endpoints below require `requireAdmin`; mutations require same-origin. Route file is in parentheses.

| Method/path | Handler/purpose | Request and DB effects |
|---|---|---|
| `GET /api/admin/dashboard` (`admin.js`) | dashboard summary | Counts `Media` by status/type, categories and missing alt text; latest 8 activity rows. |
| `GET /api/admin/activity-logs` (`admin.js`) | activity list | Latest 200 `ActivityLog` rows. |
| `GET /api/admin/preview` (`admin.js`) | admin preview payload | `getPublicContent({includeDrafts:true})`, includes published + draft Media; no frontend caller found. |
| `GET /api/admin/projects/mobixa` (`admin.js`) | read fixed case study | `Project` slug mobixa; no frontend caller found. |
| `PATCH /api/admin/projects/mobixa` (`admin.js`) | update fixed case study | Full `projectSchema`, upsert by fixed slug; writes Project; no frontend caller found. |
| `GET /api/admin/settings` (`admin.js`) | read global settings | Settings key main; default DTO if absent. |
| `PATCH /api/admin/settings` (`admin.js`) | save settings | Full settings schema; upsert key main; ActivityLog entry. |
| `POST /api/admin/password` (`admin.js`) | change own password | Current and new password (12–200 chars); bcrypt cost 12; increments `tokenVersion`; keeps current session, invalidates other sessions. |
| `GET /api/admin/portfolio` (`portfolio.js`) | **Not present**; admin UI consumes public `/api/portfolio` under shared data-loading code. | Write endpoints below are protected under router mounting. |
| `POST /api/admin/portfolio` (`portfolio.js`) | add root Mobixa item | Multipart kind fields + optional required image for client/gallery/screen. Image max 2 MB; JPEG/PNG/WebP magic bytes; video kinds validate YouTube URL; creates PortfolioItem, uploads image to Cloudinary. 201 on success. |
| `PUT /api/admin/portfolio/content/:section` (`portfolio.js`) | save root Mobixa text section | `{data}`; allowed sections brand/hero/stats/plans/compare/why/stack/about/roles; Zod validation; upserts nested section in PortfolioContent. |
| `DELETE /api/admin/portfolio/content/:section` (`portfolio.js`) | reset section to default | Unsets nested field; allowed section list only; logs action. |
| `DELETE /api/admin/portfolio/:id` (`portfolio.js`) | remove root item | Valid ObjectId; Cloudinary destroy attempt if publicId present, then delete; logs. |
| `GET /api/admin/categories` (`categories.js`) | list categories | DB-backed. Current UI caller not found. |
| `POST /api/admin/categories` (`categories.js`) | create category | Name 1–40; slugify + suffix uniqueness; ordered after last. |
| `PATCH /api/admin/categories/reorder` (`categories.js`) | bulk order | `{ids:[...]}` 1–500 ObjectId-like strings. |
| `PATCH /api/admin/categories/:id` (`categories.js`) | rename/visibility | Name up to 40 and/or boolean `isVisible`. |
| `DELETE /api/admin/categories/:id` (`categories.js`) | delete unused category | Rejects with 409 if Media references it. |
| `GET /api/admin/media` (`media.js`) | list media/categories | Used by no current frontend caller; `Media` and `Category`. |
| `POST /api/admin/media` (`media.js`) | add external video | `kind:"external"`, URL, title, caption/category/status/thumbnail. Only YouTube/Vimeo parsed; default draft. |
| `POST /api/admin/media/upload-signature` (`media.js`) | signed Cloudinary upload parameters | `{type:"image"|"video"}`. Cloudinary config required. |
| `POST /api/admin/media/upload` (`media.js`) | finalize direct upload | Validates filename, upload result signature, type, URL, ID, bytes, format; max image 10 MB/video 100 MB; saves Media. |
| `PATCH /api/admin/media/reorder` (`media.js`) | bulk order | IDs list; bulk writes displayOrder. |
| `PATCH /api/admin/media/:id` (`media.js`) | update media metadata/status | Title ≤120, caption/alt ≤240, status enum, category ID, isFeatured, thumbnail URL. Published images require nonempty alt text. Setting featured clears other featured records. |
| `DELETE /api/admin/media/:id` (`media.js`) | delete Media record/asset | Attempts Cloudinary deletion or local file deletion, then DB row; local cleanup gets two attempts and reports cleanup failure. |

`categories.js` and `media.js` are mounted under admin route; a search of current frontend source found no requests to these APIs. Their schemas/handlers are implemented but lack a current admin page.

## Validation details

- Project: title required ≤120; text field caps; HTTP(S) live URL; facts ≤8; features ≤24; technologies ≤40; responsibilities ≤20; outcomes ≤8.
- Settings: owner name ≤80; valid/empty email; max 8 social links with HTTP(S) URLs; SEO title ≤70; description ≤180.
- Categories: name 1–40.
- Media: title 1–120; caption/alt ≤240; status draft/published/hidden; thumbnails HTTP(S); public video link must be supported host and parseable ID.
- Root portfolio content uses per-section caps in `routes/portfolio.js`: strings max 600 (some fields 2000); stats max 8 rows; plans max 6 and 20 features each; compare max 40 rows / 2–8 cells; why max 12; stack max 8 groups / 12 items; about values max 6/websites max 4; roles max 10 / modules max 12, with subtopic/step caps.
- Root portfolio image forms: single file, max 2 MB and magic-byte check; only JPEG, PNG, WebP. Images are sent through Cloudinary service.

## API call map from frontend

- Login pages: `/api/auth/me`, `/api/auth/login` (`LoginPage`, `LoginForm`).
- Protected gate: `/api/auth/me` (`AdminLayout`).
- Dashboard: `/api/portfolio`, `/api/admin/dashboard` (`DashboardPage`).
- Content editor: `/api/portfolio` and `/api/admin/portfolio` POST/DELETE/content PUT/DELETE (`adminTools`, `ItemsPanel`, `ContentEditor`).
- Settings/password: `/api/admin/settings`, `/api/admin/password` (`SettingsPage`, `SettingsForm`).
- Activity: `/api/admin/activity-logs` (`ActivityPage`).
- Logout: `/api/auth/logout` (`AdminShell`).
- No current UI call to `/api/admin/media`, `/api/admin/categories`, `/api/admin/projects/mobixa`, or `/api/admin/preview` was found.
