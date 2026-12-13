# Admin User Manual

This manual covers the admin screens that the current frontend actually exposes. It is for the existing Mobixa content panel, not a Hotel PMS back office.

## Access and account

1. Start the API and frontend from the project root (two terminals): `npm run dev`, then `npm run dev:frontend`; open `http://localhost:5173/admin/login`. Or build and use `npm start` to serve the site/API on port 5000; open `http://localhost:5000/admin/login` (change `PORT` if that port is occupied).
2. Sign in with an existing admin email/password. Public registration is absent.
3. First account: configure `backend/.env`, then use `npm run seed:admin` for admin-only initialization. This command now exists in this working copy and guards for `hotel_portfolio`. It will not change an existing password. The legacy `npm run seed` also creates default Mobixa project/settings/categories.
4. Keep `AUTH_SECRET` stable while sessions should remain valid; a password change increments token version and invalidates other sessions.

## Dashboard (`/admin`)

Shows greeting, counts for sample-content sections, how many text sections have saved overrides, setup checklist, quick links, and recent activity. Use **Edit website** or the checklist/quick actions to reach a content tab. **View live site** opens `/` in another tab. Dashboard information is read-only; it is not hotel sales analytics.

## Website content (`/admin/portfolio`)

The page starts at Pricing if no tab query is provided. It has horizontal tabs on small screens and a vertical group menu on larger screens. Use **Live preview** for a `/` iframe; switch Mobile/Desktop, refresh, close. The preview reloads after saved changes. Unsaved section edits trigger a leave/reload warning.

### Text and structured sections

| Tab | What it edits | Practical steps |
|---|---|---|
| Brand & contact | Mobixa name/tagline/company/WhatsApp/phone/email/address | Edit fields; WhatsApp should be digits with country code and no plus. Save changes. |
| Home headline | Hero headline and introduction | Edit text, save, check top section. Other hero labels/graphics remain hardcoded. |
| Numbers | Stats rows (emoji/value/label) | Add, reorder with Up/Down, remove; save. |
| Pricing plans | Plan IDs/names/emoji, LKR and USDT amounts, target, feature rows, popular flag | Add/edit/reorder/remove plan; blank/null price shows custom/contact behavior; save. API allows up to 6 plans and 20 features each. |
| Compare table | Feature rows and plan values | Edit cell values; “yes/no” are converted to booleans; save. API permits up to 40 rows, 2–8 cells per row. |
| Why choose us | Emoji/title/body rows | Add/reorder/remove and save; API allows 12 rows. |
| Tech stack | Groups and `[emoji,name]` values | Add/edit/reorder groups and rows; save. This is Mobixa marketing copy. |
| About Raxwo | About paragraph, values, website names/URLs | Edit and save. Screenshot assets are still code/static-file paths. |
| Features by role | Role definitions and nested modules (emoji/title/screenshot key/description/highlights/steps) | Edit role and nested features; save. These are product feature descriptions, not admin permissions. Screenshot key must match screenshot item naming to use uploaded image. |

Editor changes remain local until **Save changes** or Ctrl/Cmd+S. **Restore original** confirms first, deletes that section override, and restores bundled default. If a save fails, toast/error is shown and draft remains. Schema limits are enforced server-side; see API/data docs.

### Item tabs

| Tab | Required item data | Steps / behavior |
|---|---|---|
| Client logos | Client name + JPG/PNG/WebP image | Add file and save. First database client item replaces all sample logos. Remove asks confirmation; item is immediately gone. |
| Gallery photos | Caption/title, type (`system` or `shop`), image | Add; filter and lightbox display are on public page. First saved gallery item replaces bundled gallery. |
| Screenshots | Feature key, device (`pc`, `tab`, `mobile`), image | Choose target role feature; add image. Same key/device replaces prior screen record, and UI image loading falls back through other public screenshot filenames. |
| Testimonials | Name, shop, 1–5 rating, quote | Add/remove. First saved testimonial replaces sample set. |
| Feature videos | Title, YouTube URL, optional steps (one per line) | Add link and steps; only YouTube accepted for this item kind. |
| Customer voice videos | Name, shop, YouTube URL | Add link; only YouTube accepted for this kind. |

Images in this panel are limited by UI/server to 2 MB and inspected by file bytes (JPEG/PNG/WebP); SVG is refused. They are uploaded through backend to Cloudinary. There is no draft/publish status for these items: successful save makes them live immediately. Deletion requires a confirmation click. Errors are shown inline/toast.

## Settings (`/admin/settings`)

This page edits the separate `Settings(key="main")` document: owner name, contact email, up to 8 social links, SEO title (max 70) and description (max 180). Social URLs must be HTTP(S); email must validate. Click **Save settings**. The page text and `HomePage` indicate these fields apply to the `/case-study` template; root Mobixa uses its own `PortfolioContent.brand` instead.

The lower **Change password** form requires current password and a new password of at least 12 characters. It hashes with bcrypt, increments `tokenVersion`, reissues the current session, and invalidates other sessions. It does not change the `ADMIN_PASSWORD` environment value.

## Activity log (`/admin/activity`)

Displays up to the latest 200 records: admin email, action, detail, relative time. Search matches action/detail/email; type buttons filter resource type. Logging is best effort (a log failure does not fail the underlying action). This is a system audit trail, not a user-editable log.

## Sidebar, command palette, responsive controls, logout

- Sidebar is Dashboard / Website content / Activity log / Settings.
- Press Ctrl/Cmd+K to open the command palette; search/jump to page or edit tab; Escape closes.
- Mobile menu opens/closes via button, backdrop or Escape.
- Bottom identity area shows current admin and a sign-out icon. Sign out clears session cookie and returns to login.
- Toasts and loading/error states appear per screen. Unauthorized API 401 causes browser helper redirect to `/admin/login`.

## Not available in this UI

There is no project switcher, multi-product/project CRUD, admin user manager, user roles, customer portal, hotel operations, or separate media-library screen. `/api/admin/media`, `/api/admin/categories`, `/api/admin/projects/mobixa`, and `/api/admin/preview` exist in backend source but are not called by frontend screens in this checkout. Do not expect navigation to these actions in the panel.

## After saving

Open `/` in another tab or use Live preview. Content API reads saved values dynamically, so no frontend build or redeployment is needed. Browser/API caches are not explicitly configured for CMS responses; reload/preview refresh obtains updates. Static bundled images/code changes still require rebuilding/redeploying.
