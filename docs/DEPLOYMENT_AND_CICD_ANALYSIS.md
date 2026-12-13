# Deployment and CI/CD Analysis

> Historical implementation snapshot. For current commands, CI behavior, production hosting, and environment configuration, use [HOTEL_PORTFOLIO_PRODUCTION_DEPLOYMENT_GUIDE.md](HOTEL_PORTFOLIO_PRODUCTION_DEPLOYMENT_GUIDE.md).

## Runtime modes

| Mode | Commands | Ports/data behavior |
|---|---|---|
| Backend development | Root `npm run dev` | Runs `node --watch server.js`; API default port 5000; loads `backend/.env`; connects Mongo on listen. |
| Frontend development | Root `npm run dev:frontend` (separate terminal) | Runs Vite at 5173; `/api` and `/uploads` proxy to hardcoded `http://localhost:5000`. If API is on another port, Vite proxy must match. |
| Built local app | `npm run build`, then root `npm start` | Build frontend to `frontend/dist`; Express serves built static SPA and API together on `PORT` or 5000. |
| Frontend-only build | `npm --prefix frontend run build` | Vite static bundle. |
| Vercel | `vercel.json` | Static frontend build plus Node serverless handler for `/api/*` and robots/sitemap; frontend fallback and asset routing defined. |

`server.js` loads `backend/.env` before dynamic-importing app/database modules. Outside `VERCEL`, it starts Express, serves `frontend/dist` if it exists, and asynchronously attempts MongoDB connection. A missing database URI does not prevent the HTTP listener callback, but database-dependent API/auth is unavailable. `PORT` default is 5000; prior local environment showed port 5000 was already occupied by macOS Control Center, so a local operator may need `PORT=5001 npm start`. The Vite proxy still points to 5000.

## Build and CI

`.github/workflows/ci.yml` has one job:

1. Triggers on every push and pull request.
2. Runs Ubuntu latest.
3. Checks out source with `actions/checkout@v4`.
4. Sets up Node 20 with `actions/setup-node@v4`.
5. Runs root `npm ci`.
6. Runs `npm run build`.

There are no test commands in the workflow, no deployment job, no secrets mapping, and no release/version publication step. Build script invokes frontend `npm install` then frontend Vite build. Thus CI does a build check, not a full test suite or verified deployment.

## Hosting configuration

`vercel.json` declares two builds: `server.js` via `@vercel/node`, and frontend static build with `distDir=dist`. It routes `/api/*` to server, robots/sitemap to server, assets/files to frontend, and remaining routes to SPA index. This is repository configuration only. There is no proof here of a linked Vercel project, production URL, configured Vercel environment variables, domain, deployment history, or automatic deployment activation.

For a regular server, `npm start` serves both static UI and API if `frontend/dist` exists. A persistent writable disk is needed for local file storage if that path is used; current admin image upload uses Cloudinary. Vercel functions are ephemeral/read-only for local file upload, but Cloudinary is intended to externalize media. The README says Vercel uploads do not work for local uploads; direct Cloudinary flow should be distinguished from any legacy local flow.

## Environment variables

Do not place actual values in docs/chat/source. `backend/.env.example` provides placeholders; `server.js`, seed scripts, and libraries consume `backend/.env`.

| Variable | Required? | Purpose/consumer | Safe example shape / missing behavior |
|---|---|---|---|
| `PORT` | Optional | `server.js` listen port; default 5000 | `5001`; Vite's API proxy remains hardcoded 5000 unless changed. |
| `MONGODB_URI` | Required for auth/admin persisted content | Mongoose connection in `db.js` | `mongodb+srv://<user>:<password>@<host>/hotel_portfolio?...`; missing: public content uses defaults, `/auth/me` reports not ready, login/write paths fail. Never paste real URI. |
| `AUTH_SECRET` | Required for sessions | HS256 `jose` session helper | At least 32 random chars (example generation command: `openssl rand -base64 48`); missing/short makes session signing fail. |
| `ADMIN_NAME` | Optional for seed | Admin initializer; defaults to `Admin` | Plain display name. |
| `ADMIN_EMAIL` | Required for first-admin seed | Seed selects normalized lowercase email | Safe placeholder format only; missing prevents account creation. |
| `ADMIN_PASSWORD` | Required for first-admin seed; not needed for normal runtime after initialization | Seed bcrypt-hashes at cost 12; min length 12 | Use local secret manager/private `.env`; missing blocks seed. Existing admin seed never changes hash. |
| `CLOUDINARY_CLOUD_NAME` | Required for Cloudinary media operations unless supplied by URL | Cloudinary config | Cloud name only; incomplete config returns controlled upload/sign/delete error. |
| `CLOUDINARY_API_KEY` | Required for media operations unless URL fallback | Cloudinary API credentials | Never publish. |
| `CLOUDINARY_API_SECRET` | Required for media operations unless URL fallback | Signing/verification/delete | Never publish. |
| `CLOUDINARY_URL` | Alternative/fallback | Parsed as `cloudinary://key:secret@cloud` | Do not print; only needed if explicit three fields are not complete. |
| `UPLOAD_DIR` | Optional | Legacy local file directory; default repo `uploads/` | Writable directory path. Current root admin image add flow uploads to Cloudinary instead. |
| `SITE_URL` | Optional | Sitemap/robots links; default `http://localhost:5000` | Public origin URL. |
| `NODE_ENV` | Runtime/deployment controlled | Cookie `secure` flag true in production | Set to `production` in HTTPS production. |
| `VERCEL` | Platform-provided | Entry point avoids local static serving/listen when Vercel | Not generally set manually. |

No frontend `VITE_*` API base variable exists. Client uses same-origin relative `/api`; development proxy is configured in `frontend/vite.config.js`.

## Commands in package metadata

Root scripts: `npm run dev`, `npm run dev:frontend`, `npm start`, `npm run build`, `npm run seed`, `npm run seed:admin`. Frontend scripts: `npm run dev`, `npm run build`, `npm run preview` when invoked with `--prefix frontend`. `npm test` is not defined. `backend/lib/cloudinary.test.js` is a Node test file, but no root test script or CI test step is declared.

## Operations not verified

No GitHub account/workflow run, Vercel project/link/environment, production domain, DNS, deployment logs, or production health check was inspected. CI/deployment activation cannot be asserted from repository files alone. Prior local build was run in an earlier conversation and passed, but no build was run in this no-implementation discovery task.
