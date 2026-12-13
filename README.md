# Hotel Portfolio

Internal project/package name: `hotel-portfolio`.

This workspace adapts the existing single-product portfolio and Admin CMS to market the Hotel PMS product. **Hotel PMS is the working product name supplied for this implementation; its official commercial name, company identity, logo, prices, customers, and contact details have not been confirmed.** This application is a marketing site and CMS. It does not implement operational hotel reservations, rooms, guests, payments, or staff records.

The original Mobixa discovery reports remain historical documentation. The implementation decisions, CMS guide, screenshot map, and video plan are documented separately:

- [Hotel PMS marketing implementation](docs/HOTEL_PMS_MARKETING_IMPLEMENTATION.md)
- [Admin CMS guide](docs/HOTEL_PMS_ADMIN_GUIDE.md)
- [Demonstration video plan](docs/HOTEL_PMS_VIDEO_PLAN.md)
- [Production deployment guide](docs/HOTEL_PORTFOLIO_PRODUCTION_DEPLOYMENT_GUIDE.md)

## Run locally

Use the existing `backend/.env` and `hotel_portfolio` database configuration. Do not replace the environment file or rerun admin setup for the existing administrator.

```sh
npm ci
npm --prefix frontend ci
npm start
```

`npm start` checks whether `frontend/dist` needs rebuilding, waits for Express and MongoDB, then opens the public site. It prints the public, admin login, and case-study URLs. Set `OPEN_BROWSER=false` to keep the browser closed, or `PORT=5001 npm start` to choose another port.

For development, run both frontend hot reload and automatic backend restarts together:

```sh
npm run dev:all
```

The Vite site is at `http://localhost:5173` and proxies API requests to the backend. To run only the API with backend watch mode use `npm run dev`; to run only Vite use `npm run dev:frontend`.

The Admin login is at `/admin/login`; use the existing administrator account. `npm run seed:admin` is only an initialization command for an empty, approved portfolio database and is not needed for this configured workspace. Do not run `npm run seed` as a routine start command.

If macOS reserves port 5000, use `PORT=5001 npm start` and open `http://localhost:5001`. For Vite development on that backend port, start the backend with `PORT=5001 npm run dev`, then start Vite with `API_PORT=5001 npm run dev:frontend`. If Vite reports an existing process lock for port 5173, use that running site or stop its terminal with Ctrl-C before restarting with the new API port. The lock helps avoid duplicate servers.

## Checks

```sh
npm test
npm --prefix frontend run build
```

The tests are offline and do not upload files or connect to MongoDB or Cloudinary.

## Admin CMS

The root marketing page at `/` uses the Hotel PMS section editor and item manager. Saved content takes effect after save/reload. The `/case-study` page uses separate Project, Settings, Category, and Media data paths. In Settings, contact and SEO fields apply to `/case-study`; root page contact and metadata are in **Website content → Brand & contact**. The demo request form opens an email draft when an approved contact email is configured; it does not store leads on the server.

## Data and external services

- The configured database remains `hotel_portfolio`. No database migration was run as part of this source implementation.
- Hotel content uses `PortfolioContent.key = "hotel-pms"`, `Project.slug = "hotel-pms"`, `Settings.key = "hotel-pms"`, and `siteKey = "hotel-pms"` for item, media, and category records. Previous records without these keys are left untouched and are not shown on the Hotel PMS pages.
- Existing admin authentication, the session cookie name, environment variable names, and Cloudinary credentials are preserved. New uploads use Hotel Portfolio public IDs; legacy `mobixa-<UUID>` IDs remain verifiable for existing assets.
- Actual approved Hotel PMS screenshots and demonstration videos were not supplied. The site displays labelled placeholders and empty states until an administrator adds approved, synthetic demo assets.
- No production domain or deployment status is known. The project has no hard-coded canonical domain or sitemap URL.

## Ownership and publishing

The project operator confirms that company and rights-holder authorization has been obtained for private repository integration and production hosting. Third-party packages, fonts, photographs, online services, and any customer-provided media remain subject to their own licenses, terms, and attribution requirements. Review those terms for the specific materials used before distribution.
