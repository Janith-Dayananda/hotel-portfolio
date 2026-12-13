# Commercial and Connected Platform Enhancement

## Summary

The Commercial Information and Connected Platform areas have been redesigned as customer-facing product experiences. The commercial section now combines editable CMS pricing, an explicitly enabled local pricing preview, package comparison, FAQs, value statements, and conversion links. The platform section now presents an interactive department ecosystem, device-specific screenshot previews, capability cards, source-backed product facts, and a qualified guest-journey story.

No database, Cloudinary, authentication, administrator account, or environment configuration was changed. Demo prices are frontend development content and are never written to MongoDB.

## Previous design weaknesses

- Commercial content was presented as a basic pricing area without a complete billing toggle, layered comparison, or polished conversion experience.
- Development examples could be mistaken for approved pricing if presented as normal page content.
- The platform story did not make the relationship between hotel departments easy to explore.
- Product screenshots and role modules needed a more direct path into those commercial and platform experiences.

## Commercial section

The public `pricing` section now contains a premium editorial heading, three balanced package cards, a monthly/annual control, comparison, commercial value cards, an FAQ accordion, and a final demo/contact banner. The center Professional package is identified as a **Featured package**, not as a sales-proven bestseller. The comparison can expand from a short preview to the full list. On narrow screens, the cards stack and comparison data is rendered in readable package-oriented layouts.

The demo packages use the requested illustrative LKR prices: Essential at LKR 14,900 monthly / LKR 143,040 annually, Professional at LKR 29,900 monthly / LKR 287,040 annually, and custom Enterprise pricing. The demo banner explicitly says that the content is illustrative and is not an approved offer or an enforced entitlement. An illustrative 20% annual reduction note appears only in this mode. If the demo flag is on and no non-empty CMS plan list is saved, the demo packages fill the section. Any saved non-empty CMS plan list takes precedence.

The FAQ answers are product-capability statements with configuration caveats where needed. CTAs use the existing `#contact` route; no fake form success is shown. The page continues to read approved content through the existing portfolio provider. Demo plans are only shown when Vite is in development mode and `VITE_DEMO_PRICING=true` is explicitly set. In production, absent saved plans result in a contact-for-pricing state. A saved non-empty CMS pricing section takes precedence over the demo. Demo arrays are not the CMS editor's restore/default content.

`annualLkr` and `annualUsd` are optional pricing fields. Older plan records remain valid. Annual display uses an explicitly supplied annual total and divides it by twelve only to show its effective monthly equivalent; it does not infer a discount from a monthly CMS price. A plan without an annual total displays annual pricing on request. Currency display uses configured LKR/USD values only; no exchange rates are calculated.

The CMS includes pricing description and optional annual-price fields, comparison rows, and an FAQ editor. Backend validation accepts the existing pricing format plus these optional fields and limits FAQs to twelve entries. Restore Original continues to remove the Hotel section override and returns the production page to contact-for-pricing. Existing saved CMS content was not read from or written to the live database during implementation.

When the same development flag is enabled and no About section has been saved, the About section displays an illustrative product-concept profile and three capability values. It is labelled as demo copy and avoids inventing a company history, founding date, location, staff, or customer claims. A saved CMS About section takes precedence, and the production fallback remains the factual Hotel PMS product description.

## Connected Platform section

The `platform` section uses an emerald ecosystem layout with a central Hotel PMS core, eight interactive department nodes, and highlighted SVG connection paths. Selecting or keyboard-focusing a node updates the workspace heading, description, feature highlights, and screenshot preview. Small screens use an accessible tap-operated department grid instead of compressing the radial map. The diagram is explicitly described as a capability grouping, not proof of direct automation between every module.

The preview resolves screenshot keys through the existing screenshot hook and CMS role data. Current defaults are:

| Department | Screenshot key |
|---|---|
| Rooms | `room-dashboard` |
| Reservations and guests | `admin-reservations` |
| Restaurant and dining | `restaurant-operations` |
| Events and banquets | `admin-events` |
| Finance | `finance-dashboard` |
| Housekeeping | `housekeeping-board` |
| Maintenance | `maintenance-board` |
| Administration | `superadmin-properties` |

The preview offers desktop, tablet, and mobile selectors. It uses uploaded assets when available and a compact labelled placeholder otherwise; it does not fabricate interface screenshots or stretch one device image into another. The bento capability area pulls role/module text and screenshot keys from existing CMS role content. Existing `why` section content is still rendered as platform capability cards.

The section displays three CMS-derived product facts and three additional facts (three operational dashboards and two export formats). Its guest journey and capability descriptions avoid claiming unverified automatic handoffs. The role and module explorer elsewhere on the site remains in place.

## Design, responsiveness, and accessibility

The redesign uses the existing emerald, champagne, ivory, and neutral palette, display typography, and Framer Motion dependency. Motion is limited to transitions and reveal/hover effects; the project's reduced-motion CSS preference is preserved. Pricing and department controls expose pressed state, department controls are buttons, FAQ rows use button/expanded semantics, and previews receive descriptive alternative text. Pricing cards stack naturally. The ecosystem diagram is replaced by a two-column department selector on smaller viewports. Comparison has a mobile package presentation.

The production build and source tests were run. No browser automation tool was installed in the workspace, so the requested visual checks at 320, 375, 390, 768, 1024, 1440, and 1920 pixels were not run. This report does not claim a manual or automated browser viewport inspection.

## Files created

- `docs/HOTEL_COMMERCIAL_AND_CONNECTED_PLATFORM_ENHANCEMENT.md` — this report.
- `frontend/src/lib/pricing.js` — pure price formatting and explicit annual-total calculations.

## Files modified

- `frontend/src/components/mobixa/Portfolio.jsx` — premium pricing and connected ecosystem sections, dynamic previews, comparison, value content, FAQ, and contact CTAs.
- `frontend/src/components/mobixa/portfolioData.js` — isolated demo plans/comparison, FAQ defaults, and development-only gate.
- `frontend/src/components/mobixa/ContentEditor.jsx` — pricing description, annual LKR/USD, and FAQ editing controls.
- `frontend/src/components/mobixa/adminMeta.js` — FAQ tab and pricing/FAQ admin descriptions.
- `frontend/src/index.css` — commercial and ecosystem presentation styles and responsive rules.
- `frontend/src/App.jsx` — `platform` section anchor registration.
- `backend/routes/portfolio.js` — backward-compatible optional pricing fields and FAQ validation.
- `backend/lib/product-content.test.js` — tests added for demo gating, calculations, and schema compatibility.
- `docs/HOTEL_PMS_ADMIN_GUIDE.md` — development pricing preview and commercial CMS instructions.

## Verification results

Executed from the project root:

```text
npm test
8 tests passed, 0 failed.

npm --prefix frontend run build
Vite production build succeeded; 428 modules transformed.
```

Vite emitted a bundle-size advisory: the main minified JavaScript chunk is approximately 501.63 kB (156.14 kB gzip), slightly above its 500 kB warning threshold. This did not fail the build.

The test suite includes checks that demo prices are enabled only for explicit Vite development mode, calculations use saved annual amounts without inventing annual prices, and old pricing plus new annual and FAQ fields validate. The commands do not connect to MongoDB or Cloudinary. No live save, restore, upload, browser interaction, or viewport test was executed.

## Remaining limitations

- Official package pricing and entitlements have not been supplied. Production therefore remains contact-for-pricing until an administrator saves approved pricing in the CMS.
- Product screenshots are only visible where approved images already exist under the listed keys; otherwise users see an honest placeholder.
- Contact actions depend on existing contact configuration.
- Browser-level visual and interaction verification remains outstanding because browser automation was unavailable.
- The build's main-chunk size advisory remains.
