# Hotel PMS Marketing Implementation

## Purpose and boundaries

The root route (`/`) presents the Hotel PMS product using the existing portfolio layout and CMS. `/case-study` now presents a Hotel PMS case study. The app remains a single-product marketing site; it is not the operational PMS and does not add rooms, reservations, guest records, hotel payments, or other operational product models to the portfolio database.

The supplied product handover is the source for marketing facts. The product's official commercial name, company identity, logo, public contact information, prices, customer references, testimonials, approved product screenshots, videos, project dates, team details, commercial deployments, and measured results were not supplied. Those fields are blank, omitted, or explicitly pending confirmation. The current `Hotel PMS` name is temporary.

## Root marketing page

The existing design and section flow are retained: navigation, animated hero, product overview, workflow, role workspaces, video area, pricing, feedback, benefits, gallery, technology stack, about, contact, and footer. Existing animation, responsive controls, gallery/lightbox, role selection, and Admin preview features remain.

The bundled defaults now include:

- Product name `Hotel PMS`, tagline “One connected view of the guest journey.”, the supplied hero copy, rotating workflow lines, and two supplied calls to action.
- Verified product facts: 18 logical business modules; eight role values; four department grant areas; finance line and doughnut charts; CSV and XLSX exports.
- Eight product role workspaces: customer, admin, staff, manager, finance, housekeeping, maintenance, and super admin. These are product roles, not roles within this portfolio Admin.
- The supplied room-search → stay-management → room-preparation workflow. Copy avoids unsupported automatic payment, housekeeping, booking lock, or invoice claims.
- The source-provided stack: React 18.3.1, React Router 6.23.1, Axios 1.6.7, Express 4.21.2, MongoDB/Mongoose 8.15.0, JWT/bcryptjs, Chart.js 4.5.0/react-chartjs-2, CSV/XLSX/PDF utilities, and the supplied UI libraries. PayHere is described as integration code. OpenAI concierge availability is optional/configuration dependent. Firebase and Google Cloud Storage are not marketed.

Unprovided logo, customer logos, gallery images, screenshots, testimonials, videos, and pricing are not fabricated. Their empty states do not restore old Mobixa material. The contact form opens a pre-filled email draft when the administrator configures an approved root contact email; the visitor must send the draft. There is no lead storage API.

Root metadata uses the supplied page title and description and can be edited through **Website content → Brand & contact**. No public domain is configured, so no canonical URL, sitemap host, or social-sharing image was invented. A neutral Hotel PMS favicon is used instead of a Mobixa logo.

## Screenshot conventions

The existing Screenshot item workflow remains in use. New Hotel-specific image names are available in the screen selector. The hero's two requested keys are:

| Key | Hero use | Recommended upload |
|---|---|---|
| `customer-home` | Guest website preview; main preview when a PC staff dashboard is not uploaded | PC screenshot |
| `staff-dashboard` | Staff dashboard preview; main focal view when its PC screenshot is uploaded | PC screenshot |

The role workspace modules point to canonical keys, including `customer-bookings`, `customer-dining`, `customer-events`, `customer-profile`, `customer-concierge`, `admin-rooms`, `admin-reservations`, `admin-guests`, `finance-dashboard`, `restaurant-operations`, `menu-management`, `admin-events`, `housekeeping-board`, `admin-attendance`, `room-dashboard`, `event-dashboard`, `maintenance-board`, `staff-attendance`, and the `superadmin-*` keys. Shared views deliberately reuse canonical keys: finance uses `finance-dashboard`; front desk uses `admin-reservations`; housekeeping uses `housekeeping-board` and `admin-rooms`.

Screenshot resolution is CMS-only and device-specific. A missing PC/tablet/mobile image shows a labelled placeholder; it never falls back to old static Mobixa assets or another device. Device preview controls remain, but their presence is not a claim that responsive PMS behavior was verified. Only publish approved screenshots with synthetic data and no guest, payment, financial, credential, or internal data.

## Case study (`/case-study`)

The page uses the existing case-study layout and now contains the supplied title and subtitle, source-level executive summary, business context, implementation scope, module/role facts, and technical stack. It states that no measured commercial outcomes or deployment results were supplied. It does not invent a client study, live URL, project dates, team size, individual responsibilities, customer names, or adoption/results claims. `Project.outcomes` remains empty. Case-study contact, social, and SEO settings are stored separately from root marketing brand/contact metadata.

## Content preservation and database scope

The old reports describe `main`/`mobixa` content records that can override the former defaults. Instead of overwriting those records, this implementation uses a separate Hotel namespace:

- Root sections: `PortfolioContent.key = "hotel-pms"`.
- Root items: `PortfolioItem.siteKey = "hotel-pms"`.
- Case study and settings: `Project.slug = "hotel-pms"`, `Settings.key = "hotel-pms"`.
- Case-study media and categories: `Media.siteKey` and `Category.siteKey` equal `"hotel-pms"`.

Existing records are not migrated or deleted. Legacy media/categories without `siteKey` and legacy Project/Settings/PortfolioContent entries remain preserved but are not returned to the Hotel PMS page or its CMS lists. Administrators should review any old material that they intentionally want to reuse, verify publication approval, and re-enter it through the Hotel PMS Admin. There is no automatic copy/migration. Since no DB migration was run, rollback is a source rollback; old records remain available under their prior identifiers. Back up MongoDB before any future manual migration.

The public and protected Project API keeps `/api/projects/mobixa` as a compatibility alias for `/api/projects/hotel-pms`; both endpoints now read/write only the Hotel PMS `hotel-pms` record. The alias never loads or edits the legacy `mobixa` document. The public visitor route remains `/case-study` and displays only the Hotel PMS defaults/data.

The configured database remains `hotel_portfolio`; no operational Hotel PMS database was accessed. No DB or Cloudinary writes were performed during this implementation. Existing authentication credentials, admin identity/hash/token version, session cookie naming, and environment files were not changed.

## Cloudinary

Existing signed upload, response validation, file sniffing, 2 MB portfolio image limit, metadata storage, cleanup, optimization, and credential configuration remain. New uploads use `hotel-portfolio-<UUID>`. Verification accepts both this exact Hotel prefix and the legacy `mobixa-<UUID>` prefix for already-stored assets; it rejects arbitrary public IDs. Existing assets were not renamed or bulk-deleted. Tests use synthetic Cloudinary response data and make no network requests.

## Known operating limits

- Root CMS item management supports adding/removing existing item kinds; it is not a general media library. The separate backend Media/Category API remains available to the case-study stack, but no new large media manager was built.
- YouTube video items appear only after approved links are added. No placeholder video IDs were created.
- Product demo inquiry submission uses `mailto:` and does not persist leads.
- Website marketing claims have not been runtime-verified against the original operational PMS application in this workspace; the supplied handover remains their source.
- No external deployment or domain is verified.

## Verification

`npm test` passes offline regression tests for Hotel defaults, empty media/pricing defaults, eight product role values, case-study defaults, and Cloudinary ID compatibility. `npm --prefix frontend run build` succeeds. No database credentials or Cloudinary calls are needed for those checks.

## Rights and assets

The project operator confirms that company and rights-holder authorization has been obtained for private repository integration and production hosting. Third-party packages, fonts, photography, online services, and media submitted through the CMS retain their own terms and any applicable attribution or consent requirements. The old static Mobixa assets remain in the repository for preservation/rollback but are no longer referenced by the active public pages.
