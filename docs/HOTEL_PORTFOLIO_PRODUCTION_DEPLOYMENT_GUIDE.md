# Hotel Portfolio Production Deployment Guide

This guide describes the current Hotel Portfolio source tree. The project operator confirms that company and rights-holder authorization has been obtained for private GitHub repository integration and production hosting. This task does not push to GitHub or deploy the application.

## Authorization and third-party terms

Authorization for private repository integration and production hosting has been confirmed by the project operator. Keep the repository private as intended. Removing project-level `LICENSE` and `NOTICE` files does not change third-party terms: npm packages retain the licenses declared by their respective packages; Outfit, Poppins, and JetBrains Mono fonts retain their applicable font licenses, including the SIL Open Font License 1.1 where applicable; Pexels photographs remain under the Pexels License; and MongoDB Atlas, Cloudinary, hosting providers, and any media submitted through the CMS remain subject to their service terms and applicable attribution/consent requirements. Do not remove dependency license files or required attributions.

## Architecture

- Internal project/package name: `hotel-portfolio`.
- React 18 and Vite source: `frontend/`; production output: `frontend/dist/`.
- Express 5 API and static SPA hosting: `backend/app.js` and root `server.js`.
- MongoDB Atlas access uses server-only `MONGODB_URI`. The configured application database is `hotel_portfolio`; Hotel PMS CMS records use the existing `hotel-pms` keys/namespaces. No database, content, or admin changes are part of this preparation.
- Cloudinary credentials are server-side. New media is uploaded to Cloudinary and verified before metadata is stored. Local `uploads/` storage is a legacy path and is not durable on ephemeral hosts.
- Authentication is same-origin and uses the existing HttpOnly session cookie name `mobixa_admin` for compatibility. Production cookies are Secure and SameSite=Lax. Admin API routes require authentication; login attempts are rate limited and mutations check Origin.
- Local `npm start` is an orchestration command that prepares the frontend, starts the local server, checks routes, and may open a browser. Do not use it as a hosted start command. `npm run dev:all` remains the hot-reload development command.

## Repository readiness

This workspace currently has no `.git` directory. Consequently, there is no current branch, remote, tracked-file list, or local commit history to audit. The presence of `backend/.env` was confirmed by filename only; its contents were not opened. It is ignored by the updated `.gitignore`.

The root and frontend lockfiles are retained. The empty orphan `frontend/frontend/package-lock.json` was removed because there is no package in that directory. Environment examples contain placeholders only. No Git history cleanup or credential rotation was attempted. If this source was previously committed elsewhere, inspect that repository's history separately; rotate any exposed secrets at their providers, then clean its history using an approved process.

The backend dependency was updated to Mongoose `9.13.4` (MongoDB Node driver `7.9.1`) to resolve the MongoDB driver advisories found during preparation. Both the root and frontend lockfiles were refreshed. On 2026-12-13, `npm audit` and `npm --prefix frontend audit` reported zero vulnerabilities. Re-run the audit before release because advisory results change over time.

### GitHub preparation commands

Create a **private** empty GitHub repository in the company-authorized organization. From this project root, review ignored files before committing:

```sh
git init -b main
git check-ignore -v backend/.env .env frontend/.env
git status --short --ignored
git add --all
git diff --cached --check
git status --short
git commit -m "Prepare Hotel Portfolio for deployment"
git remote add origin git@github.com:COMPANY_ORG/hotel-portfolio.git
git remote -v
git push -u origin main
```

Replace `COMPANY_ORG` with the approved organization. If a remote already exists after initialization, inspect it and do not remove or replace it without authorization. Do not add secrets, database exports, uploaded media, `node_modules`, or `frontend/dist`.

## Recommended hosting: Render Web Service

A single Render Node Web Service is the lowest-change fit for the existing persistent Express + static SPA architecture. It runs the existing Express entry point, serves `frontend/dist` from the same origin as `/api`, and keeps one reusable Mongoose connection. Render documents MongoDB Atlas setup and service outbound IP ranges in its [Atlas connection guide](https://render.com/docs/connect-to-mongodb-atlas) and [outbound IP documentation](https://render.com/docs/outbound-ip-addresses).

Create a Web Service with:

| Setting | Value |
|---|---|
| Root directory | Repository root |
| Runtime | Node |
| Build command | `npm ci && npm --prefix frontend ci && npm --prefix frontend run build` |
| Start command | `npm run start:server` |
| Health check path | `/` |
| `NODE_ENV` | `production` |
| `PORT` | Leave to Render; the service reads the injected value |

The package engine now requires Node.js `>=20.19.0`, matching Vite 8's minimum supported Node line. Production `server.js` now waits for MongoDB before opening its listener. It binds using the platform-provided interface and port. Do not use root `npm start` on Render: the local orchestrator binds to loopback intentionally.

### Vercel assessment

The existing `vercel.json` defines separate Node and static-build outputs and routes API requests to `server.js`; that entry point exports the Express app and skips local listening/static serving when `VERCEL` is set. The Mongoose connection is cached globally for warm function reuse, and the media workflow uses Cloudinary rather than requiring durable local storage.

This is structurally compatible with Vercel's serverless model, but the current config uses Vercel's legacy `builds` property. Vercel continues to support it for compatibility but recommends newer configuration patterns; see [Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json). No Vercel CLI, linked project, preview deployment, or Vercel environment settings were available here, so its route/output mapping is **not deployment-verified**. Render is recommended for this source tree because its one-process deployment matches the existing Express static-serving architecture with fewer custom build routes. Keep Vercel as an option only after a preview verifies `/`, `/api/portfolio`, `/admin/login`, `/case-study`, static assets, authentication cookies, and media flows. Never run local-disk uploads as durable storage on Vercel Functions.

## Production environment variables

Set these in the hosting provider's private environment settings, not in GitHub, source files, or frontend `VITE_*` variables:

| Variable | Requirement |
|---|---|
| `NODE_ENV` | Set to `production`. Enables Secure cookies, trusted reverse-proxy IP handling, and HTTPS HSTS. |
| `PORT` | Injected by Render; do not hardcode a port. |
| `MONGODB_URI` | Required. Use the existing Atlas cluster and the `hotel_portfolio` database path. Preserve the current app user/database; do not create or seed another database. |
| `AUTH_SECRET` | Required for sessions; use a random secret of at least 32 characters. Store it in the host secret manager. |
| `SITE_URL` | Set to the production HTTPS origin (scheme and host, no trailing path); used by robots and sitemap responses. |
| `CLOUDINARY_CLOUD_NAME` | Required for media operations when using the three-variable configuration. |
| `CLOUDINARY_API_KEY` | Required for media operations; secret-store only. |
| `CLOUDINARY_API_SECRET` | Required for media operations; secret-store only. |

`CLOUDINARY_URL` is an alternative/fallback to the separate Cloudinary values. Do not put it in the frontend. `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` are bootstrap-only fields; they are not needed for normal runtime. Keep the existing administrator and do not run either seed script against the existing database. `UPLOAD_DIR` should not point to an ephemeral filesystem if any legacy local-upload route is enabled.

The safe template is [backend/.env.example](../backend/.env.example). It contains placeholders and names the existing `hotel_portfolio` database, not credentials.

## MongoDB Atlas network access

In Atlas Network Access, allow the outbound CIDR ranges shown for the selected Render service and region. Refresh the list if Render changes the service ranges. Where available, use dedicated outbound IPs for a narrower allowlist. Do not use `0.0.0.0/0` as a shortcut. Keep the existing database and DB user; use the least-privilege role required by the app. No Atlas settings or records were changed during this preparation.

## Cloudinary and uploads

The application uses `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`, or the combined `CLOUDINARY_URL` fallback. The backend validates image signatures and formats, signs uploads, verifies Cloudinary's response, and records metadata in MongoDB. Portfolio item uploads are capped at 2 MiB; the separate direct-media workflow supports up to 10 MiB images and 100 MiB videos and verifies the signed finalization payload. Larger media is sent by the browser directly to Cloudinary rather than proxied through the API.

Automated tests use synthetic Cloudinary responses and do not upload, replace, or delete real assets. Existing Cloudinary assets are not modified by deployment preparation.

## CI and reproducible commands

The existing GitHub Actions workflow checks out the repository, installs Node 20, runs root `npm ci`, runs `npm test`, and runs `npm run build`. The build script installs frontend dependencies with `npm ci` before running Vite. Tests are offline and do not require production database or Cloudinary credentials.

Local commands remain:

```sh
npm start
npm run dev:all
npm test
npm --prefix frontend run build
```

`OPEN_BROWSER=false` disables local browser launching. Hosted Render uses `npm run start:server`, which does not launch a browser. Vercel's `VERCEL` path also does not start the local listener or browser orchestrator.

## Admin access and production verification

After deployment, open `/admin/login` and sign in with the existing authorized administrator account. Do not seed, reset, or rotate the account as part of deployment. Verify the admin API rejects unauthenticated requests and that the session cookie is HttpOnly, Secure on HTTPS, and SameSite=Lax.

Production checklist:

1. Confirm the build and service deploy succeed, and server logs show a successful MongoDB connection without printing environment values.
2. Check `/`, `/admin/login`, and `/case-study` return the expected SPA document and load their assets.
3. Check `/api/portfolio`, `/robots.txt`, and `/sitemap.xml` use the intended production configuration.
4. Sign in with the existing admin, verify protected CMS access, then sign out. Do not include credentials or cookie values in logs or screenshots.
5. Verify a harmless approved CMS read and screenshot listing. Perform a real upload/replacement/deletion only as a separately approved operations check; automated tests intentionally do not do this.
6. Confirm Atlas access is restricted to the host's egress ranges and Cloudinary settings are present only in server environment configuration.
7. Confirm HTTPS redirects/termination at the host and that `Secure` cookies and HSTS are returned on HTTPS.

No production website, browser session, live CMS, Atlas network rule, or Cloudinary operation was tested in this preparation.

## Rollback

Keep the previous successful deployment available. If a release fails its smoke checks, use the hosting provider's dashboard to roll back to the prior deployment, then verify the same public and admin routes. This code change includes no database migration; do not restore or modify MongoDB records as a code rollback step. Preserve logs for diagnosis without exporting secrets.

## Remaining publication and deployment limitations

- The project operator confirms authorization for private repository upload and production hosting; the written authorization itself is not stored in this source tree.
- There is no Git metadata, remote, or local history in the supplied workspace; previously exposed credentials cannot be ruled out from this directory.
- The existing Vercel configuration has not been run through Vercel CLI or a preview deployment.
- Browser-level responsive checks, hosted admin login, production Atlas connection, and live Cloudinary flows were not executed.
