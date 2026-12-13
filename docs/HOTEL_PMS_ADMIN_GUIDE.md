# Hotel PMS Marketing CMS Guide

## Sign in and open the CMS

Use the existing administrator account at `/admin/login`. Do not run seed/reset commands to troubleshoot the existing account. The Admin authentication, session duration, cookie, rate limiting, and password-change behavior are unchanged.

The Admin dashboard manages the marketing website. It is not a Hotel PMS operational dashboard.

## Root marketing website

Open **Website content**. The text tabs edit the root route (`/`); saving makes the change public. Restore original removes that section's Hotel override and restores the Hotel PMS code defaults.

| Tab | What it changes |
|---|---|
| Brand & contact | Working product name, tagline, approved company/contact details, root title and description metadata. Leave unknown company/contact values blank. |
| Home headline | Hero headline and intro, rotating workflow lines, and CTA text. |
| Product facts | Overview metrics. Keep facts source-supported; do not add customer/adoption numbers without evidence. |
| Pricing plans | Approved plan names, descriptions, target audiences, monthly LKR/USD prices, optional annual totals, and included features. No prices are supplied by default. |
| Package comparison | Up to six package columns. The public comparison remains absent until rows are added. |
| Commercial FAQ | Up to twelve product-supported questions and answers shown with the pricing information. |
| Platform benefits | Product-supported benefits shown as cards. |
| Tech stack | Hotel PMS technologies only; do not enter this portfolio application's stack as the product stack. |
| About the product | Product context and any approved supporting links. Company profile has not been supplied. |
| Product roles and workspaces | Role labels, module descriptions, highlights, workflow steps, and screenshot keys. There are eight default product roles. |

The `Hotel PMS` product name is temporary. Add an official name, company identity, contact details, or public claims only after approval.

## Screenshots and media

Use **Screenshots** to add/replace a named PC, tablet, or mobile screenshot. The hero keys are:

- `customer-home` — guest website preview. It is the main hero preview unless a staff dashboard PC image is uploaded.
- `staff-dashboard` — staff dashboard preview. Its PC image becomes the main hero focal view when present; otherwise it is the secondary preview.

The same screenshot can serve related role modules by using their shared canonical key. The role editor's `Screenshot name` field is the key used by the item manager. If an exact device screenshot is not uploaded, the site shows a labelled placeholder; it never stretches a PC screenshot into a phone/tablet view or falls back to old Mobixa static screenshots.

Upload only approved synthetic demo data. Exclude guest names/contact details, identity/passport data, payment references, real financial balances, admin credentials, private URLs, API keys, and tokens. The existing upload workflow remains signed and server-verified. Root CMS image uploads are limited to 2 MB and JPEG/PNG/WebP.

Other item kinds are:

- Hotel or organization logos.
- Gallery images classified as a Hotel interface or Hotel environment.
- Written testimonials and customer voice videos. Only publish verified and authorized attribution.
- YouTube feature/demo videos. Video sections remain empty until a real approved URL is configured.

The current root item workflow supports add and remove. Do not assume an item can be edited in place. Root CMS uploads and saves are live; there is no separate publish stage for these items.

## Demonstration videos

No verified demonstration URLs are supplied. Use the list in [Hotel PMS video plan](HOTEL_PMS_VIDEO_PLAN.md) when producing product videos. Do not add test YouTube IDs or unrelated media as placeholders.

## Settings page versus root brand

**Settings** changes contact/social/SEO values for `/case-study` only and lets the administrator change their own password. The root `/` marketing page's brand, contact, and SEO fields are under **Website content → Brand & contact**. This distinction is shown in the Settings page label.

The root demo request form uses an email draft, not a server-side inbox. Add an approved email in Brand & contact to enable it; test that the right email app opens and that the destination is correct before public launch.

### Commercial content and development pricing preview

Production defaults contain no prices or package entitlements. For local design review only, start Vite with `VITE_DEMO_PRICING=true` (for example, `VITE_DEMO_PRICING=true npm run dev` from `frontend/`). The preview shows an amber **Demo content** label and is available only when Vite is in development mode. In this mode, the illustrative plans appear when no non-empty plans have been saved; existing saved plan content remains in control. The About section also shows an explicitly labelled illustrative product-concept profile if there is no saved About section. Neither demo is used as the production fallback. Unset the variable or set it to `false` to disable the preview; production builds never enable it. Demo content is not saved to MongoDB automatically.

In the CMS, only enter approved packages and prices. Monthly LKR/USD and optional annual LKR/USD total fields are supported. Annual prices are never calculated from monthly values for saved CMS content. Restore Original removes the section override and returns production to the contact-for-pricing state. Comparison rows and FAQ answers are editable in their own tabs; demo package allocations remain illustrative and are not enforced by the Hotel PMS application.

## Existing content isolation

Hotel data is stored with `hotel-pms` keys. Existing content under `main`/`mobixa` or records without a Hotel `siteKey` is not shown. It is not deleted. If an old record is intended for Hotel PMS, first verify that its text and media are approved, then re-enter it using the Hotel CMS. This guide does not authorize or run a database migration.

## Maintenance checks

Run these checks after source changes:

```sh
npm test
npm --prefix frontend run build
```

They run offline and do not touch MongoDB or Cloudinary.
