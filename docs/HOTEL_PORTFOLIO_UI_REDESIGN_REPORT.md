# Hotel Portfolio UI Redesign Report

## Executive summary

The public Hotel PMS marketing experience now uses a hospitality focused emerald, ivory, and champagne palette, editorial display typography, a quieter header, a cinematic product preview, and a compact role and module explorer. Admin pages use a matching dark emerald and warm neutral palette, and the configured product name is shown in the public header/footer, login, and CMS sidebar where available.

The work is a frontend redesign. Backend APIs, MongoDB configuration and records, Cloudinary settings/assets, authentication, schemas, content isolation, and CMS save/upload/delete flows were not changed. No database or Cloudinary writes were made.

## Previous UI issues addressed

- Replaced the electric blue public color treatment with midnight emerald, forest green, ivory, sage, and restrained champagne accents.
- Simplified desktop navigation to Platform, Workspaces, Screenshots, Technology, and Pricing plus one demo CTA. All previous destinations remain available in the mobile menu and footer.
- Changed the hero composition to editorial typography and overlapping staff-dashboard and customer-home screenshot frames. An uploaded staff-dashboard PC image becomes the main view; otherwise the CMS-backed customer-home preview is the focal image. The screenshot keys use the existing CMS resolver.
- Constrained the rotating line so text wraps within its available width instead of being clipped.
- Reworked role exploration so all eight roles remain selectable and all modules remain available through a compact module list with one focused preview at a time.
- Hid empty video and testimonial sections to avoid large unconfigured blocks. The screenshot gallery retains a brief, honest empty state.
- Reset image fallback state when a CMS screenshot source changes, so a replacement upload can be shown by already-mounted previews.
- Replaced fixed admin sidebar branding with the configured Hotel PMS brand name when available.

## Design system

- Colors: midnight emerald `#071F1B`, deep forest `#123C32`, champagne `#C9A96E`, warm ivory `#F8F6F0`, charcoal `#172720`, muted sage `#81978B`, light sage border `#DCE5DC`.
- Typography: locally bundled Inter Variable for interface and body text; Georgia with system serif fallbacks for editorial headings.
- Shared tokens: CSS variables cover the palette, type families, container width, radius, and shadow.
- Motion: existing Framer Motion remains in place; global reduced-motion rules shorten CSS animation and transition durations. The mobile navigation closes on Escape and locks page scrolling while open.
- Icons: the interface uses existing SVG line marks where already available. Some CMS-managed content still contains emoji fields; those values remain intact and have not been silently rewritten.

## Public website changes

- **Navigation:** compact brand mark, configurable name/logo, smaller primary link set, a single desktop demo CTA, keyboard Escape support, mobile drawer, and anchor scroll offsets.
- **Hero:** changed default copy to “Exceptional hospitality. Effortless operations.” while retaining the existing CMS override path. Staff Dashboard is the main preview and Customer Home is the overlapping preview. Missing media still uses the existing neutral labelled placeholder.
- **Overview and workflow:** existing verified stats and three-step reservation/stay/room workflow retain their CMS data behavior and avoid unsupported automatic payment or housekeeping claims. The benefits content is presented as an editorial bento grid sourced from the existing CMS section.
- **Role workspaces:** accessible role selection, device controls, module selection, concise selected-module panel, and exact device-specific screenshots remain connected to CMS data.
- **Videos and feedback:** configured content continues to render; empty sections are omitted.
- **Gallery:** filtering, lightbox, and media management remain. Empty state is shorter and does not imply screenshots exist.
- **Pricing/contact:** pricing remains CMS-driven and has no fabricated plans or prices. The contact form remains a truthful `mailto:` draft and configured WhatsApp is supported without requiring a separate phone field.
- **Branding:** the configured brand name and approved logo are used where the public CMS provides them. No logo or company identity was invented.

## Admin CMS and case study

- Admin shell, login, fields, and dashboard now sit within the emerald/neutral visual system. The dashboard continues to show content-management counts and setup status only; it does not add operational hotel metrics.
- The sidebar and login display the saved root product name when the portfolio content API returns it, with `Hotel PMS` as the fallback. Existing login, rate limits, session, forms, and API calls are unchanged.
- `/case-study` now receives the shared editorial typography and light palette. Its navbar uses the saved project title rather than a hardcoded product string. The existing project and settings data architecture remains unchanged.

## Responsive and accessibility work

- Hero type and media use fluid Tailwind breakpoints and constrained widths. Role selectors can scroll horizontally; module choices reflow into two columns on smaller screens.
- Native buttons/links, visible focus styles, menu labels and expanded state, role selection state, image alt text, Escape to close the mobile drawer, and reduced-motion handling remain available.
- CSS includes responsive adjustments for overlapping hero previews and anchor scroll offsets.

No browser automation, visual viewport capture, Lighthouse, or assistive-technology session was available in this workspace, so exact viewport behavior and measured performance/accessibility scores have not been claimed. Inspect at 320, 375, 390, 430, 768, 1024, 1280, 1440, and 1920 pixels before release.

## Performance, compatibility, and screenshot resolution

- Inter Variable is bundled locally from the existing dependency; no external font or image services were added.
- No image assets or operational UI screenshots were fabricated or downloaded.
- `Img` now resets its fallback index when its CMS source changes. `useShotSrcs` selects only an exact-device Hotel PMS CMS upload; no static screen fallback can surface an old Mobixa screenshot. Hotel Discovery and the hero share the `customer-home` key.
- Missing keys fall through to the existing labelled placeholder. Legacy saved role keys are not rewritten, and old Cloudinary assets remain untouched.
- Current public data continues to come from the `hotel-pms` namespace. Root content is not replaced with hardcoded page content when CMS values exist.

## Main files changed

- `frontend/src/index.css`
- `frontend/src/main.jsx`
- `frontend/src/components/mobixa/Portfolio.jsx`
- `frontend/src/components/mobixa/portfolioData.js`
- `frontend/src/components/admin/AdminShell.jsx`
- `frontend/src/components/admin/Dashboard.jsx`
- `frontend/src/components/admin/LoginForm.jsx`
- `frontend/src/pages/admin/AdminLayout.jsx`
- `frontend/src/pages/admin/LoginPage.jsx`
- `frontend/src/components/portfolio/PortfolioPage.jsx`
- `frontend/src/App.jsx`
- `backend/lib/product-content.test.js`

## Verification

- `npm test`: 6 tests passed, 0 failed. This includes the updated default hero copy assertion and existing Hotel PMS/Cloudinary regression coverage.
- `npm --prefix frontend run build`: passed. Vite transformed 427 modules and generated the production bundle.
- No real database, Cloudinary, login, browser, or responsive screenshot test was run during this visual source change.

## Remaining limitations and approved media

- The official product/company name, logo, public support channels, product UI screenshots, hospitality photography, video demonstrations, client references, testimonials, and subscription prices still require approved source content. Upload screenshots with synthetic data only.
- Existing role/module and marketing sections remain content-driven, but the redesign does not create a new CMS overview/bento schema; the current role, workflow, and benefits sources remain authoritative.
- The existing admin item workflow and media capabilities are preserved; this work changes their palette and shell but does not add new editing features or change upload behavior.
- Visual review at the listed widths, browser interaction checks, Lighthouse measurements, and a real CMS preview remain release follow-up items.
