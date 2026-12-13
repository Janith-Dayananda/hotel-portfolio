# Hotel Portfolio Adaptation Strategy

This is an architectural recommendation only. No Hotel PMS changes are implemented here.

## Decision

The assumption that the entire Mobixa page can be converted into Hotel PMS by simply entering another product in the admin panel is **incorrect**. The CMS stores Mobixa section data and a small set of item kinds, but it is not a product catalog or multi-project portfolio platform. Main route, nav, copy, content model, image naming and APIs are Mobixa-oriented. The case-study template has one hardcoded project slug and no admin UI.

Recommended short-term path: **Approach D, a separate instance with its own database and Cloudinary account/configuration, combined with deliberate Mobixa content replacement or a tailored template in that isolated copy**. If the goal is a standalone Hotel PMS portfolio and there is no requirement to preserve Mobixa in the same runtime, use the existing layout/CMS patterns as a starting point but update hardcoded content and schemas as a separately scoped implementation. Keep original Mobixa system/data isolated. If the intent is to host both products on one platform, use Approach E: design and implement project-aware content/media/settings and a project selector first; do not pretend the existing admin provides this.

## Comparison of requested approaches

| Approach | Supported now? | Work/data/media | Benefits | Risks/limits | Complexity |
|---|---|---|---|---|---|
| A. Add separate Hotel PMS project through existing admin, preserving Mobixa | **No** | Needs new project CRUD/list/select UI, project IDs/references in PortfolioContent/Items/Media/Settings and public route resolution; then migrate/seed records. Existing API only `/projects/mobixa`. | Desired coexistence if complete. | Existing editor has no project scope; simply adding another Project row does nothing; same global CMS records collide. | High; Approach E prerequisite. |
| B. Replace Mobixa content via current panel | **Partly, for defined fields only** | Can edit brand/hero/stats/plans/compare/why/stack/about/roles and item kinds. Static nav/section structure, hardcoded claims/illustrations, assets, behavior, project page template need source changes. | Fast content-only prototype, no architecture rewrite. | One global page ceases to be Mobixa; code still named/structured for Mobixa; many content regions remain hardcoded; no coexistence/rollback beyond DB backup. | Low–medium if strictly content-only; still requires review for product accuracy. |
| C. Reuse same app and modify defaults, DB records, branding | **Technically possible as a replacement, not multi-product** | Change code constants, brand assets, static copy and database content; update tests/docs/SEO. | Familiar architecture; fastest full replacement if this instance is dedicated to Hotel PMS. | Database changes can affect existing Mobixa data; global keys/models; source defaults may show Mobixa when records missing. Requires strict DB backup/separation. | Medium. |
| D. Separate deployment/database/media config | **Supported operationally by current architecture** | Copy/branch project, own Mongo database (e.g. `hotel_portfolio`), own Cloudinary resources/credentials, own domain/hosting; change brand/static content and build. No multi-tenant change required. | Strong isolation, independent release and rollback; preserves Mobixa instance/data. | Duplicated maintenance; current CMS still limited to one product per deployment and copy remains Mobixa-specific until content/source adapted. | Medium. |
| E. Modify architecture for multi-product support | **Not currently present** | Add Product/Portfolio model, IDs/slug routing and scoping on CMS/settings/media/categories/activity, CRUD/authorization, selectors and migration strategy, uniqueness/indexes, tests and tenant isolation. | Proper shared multi-product CMS. | Significant security/data-leak risk if any route misses scoping; larger migration/maintenance burden. | High. |

## What can change without source edits

Current UI can change text/data in nine fixed section schemas: brand, hero, stats, plans, compare table, why, stack, about, roles; and create/remove clients, gallery photos, screenshots, testimonials, YouTube feature videos, and customer-voice YouTube items. These changes are global and Mobixa-specific. Admin can change settings/SEO for the separate case-study page via Settings, but that does not convert the main root page's Mobixa brand.

Source changes are needed for: root sections and navigation/order, new page/product routes, Hotel PMS-specific interactive workflows, non-YouTube video behavior in the root item editor, lead capture/backend, feature layouts, section-specific fields not in Zod/content editor, all bundled image/brand assets, hardcoded demo data and copy, dynamic multi-project support, role/customer/auth semantics beyond content presentation, and new APIs/database models.

## Safe implementation sequence for a future project

1. Confirm whether Hotel PMS replaces Mobixa in this dedicated copy or must coexist in a single app. Preserve/backup original database and Cloudinary assets before any migration.
2. Decide separate deployment (recommended for immediate isolation) versus multi-tenant product architecture (if coexistence is required).
3. Inventory approved Hotel PMS copy, logos, screenshots, customer claims, pricing and authorized media; do not carry over Mobixa sample claims/testimonials as real Hotel PMS facts.
4. Map each content area to admin-editable fields; identify hardcoded areas. Decide whether to adapt current content schema or introduce product-specific data model.
5. For isolated single-product copy, update defaults/branding/page components and only migrate/update that copy's database. For multi-product, design tenant scoping and enforce it on every endpoint before making UI.
6. Provision separate MongoDB and Cloudinary values; create admin using guarded admin-only initialization; never point at original `hotel_pms` database.
7. Validate public and protected flows, content fallback, upload/delete cleanup, and deployment with non-production assets before launch.

## Product marketing vs portfolio application tech

`frontend/src/components/mobixa/portfolioData.js` includes advertised Mobixa stack values such as React/Next.js, Node, Mongo, Cloudinary, etc. These are marketing copy and are editable in the `stack` section. The actual portfolio app dependency stack is in root/frontend package manifests: React 18, Vite, Tailwind, Framer Motion, Express, Mongoose, etc. Do not transform or document the product claims as application dependencies.
