# Hotel Portfolio Theme Management Guide

## Architecture

The public marketing portfolio and case study read the published theme from the existing `hotel-pms` `PortfolioContent` record. The theme is stored at `sections.appearance` as a theme identifier with publication metadata; palette values stay in the shared `frontend/src/lib/appearanceThemes.js` registry. The public API omits updater metadata. Theme API responses use `Cache-Control: no-store` so publication can be reflected promptly.

The existing CMS sections, portfolio items, administrator session, MongoDB database, and deployment routing remain in place. The theme feature does not run a migration. A pre-existing content document without `sections.appearance.activeTheme` retains the legacy emerald look; an empty/new installation uses Midnight Navy.

## Supported themes

| ID | Theme | Core palette |
| --- | --- | --- |
| `midnight-navy` | Midnight Navy & Champagne Gold | `#0C1628`, `#172B46`, `#D4B77F`, `#F8F5EF` |
| `espresso-bronze` | Espresso Brown & Bronze | `#241B18`, `#49362D`, `#D2AD87`, `#F6EFE8` |
| `ivory-navy` | Luxury Ivory & Royal Navy | `#F7F3EC`, `#E8DFD1`, `#BBA477`, `#17263C` |
| `burgundy-rose` | Burgundy & Rose Gold | `#291722`, `#592A3D`, `#D8B5A1`, `#F8F2EF` |

The shared registry defines all semantic color tokens, including button foregrounds, hover and active colors, focus rings, navigation, hero, and footer colors. Public roots receive these tokens as CSS custom properties using `data-theme`.

## Admin workflow

Open **Admin Panel → Website → Appearance & Theme** (`/admin/appearance`). Choose one of the four cards to change the unsaved preview. Use Desktop, Tablet, and Mobile to inspect the full public website inside the preview frame. The public visitor theme stays unchanged until **Save & Publish** succeeds.

**Cancel changes** restores the currently published selection without an API write. **Restore default** asks for confirmation and publishes Midnight Navy only; it does not reset CMS content. If publishing fails, the saved theme remains active and the selected theme remains available to retry.

## Persistence and APIs

MongoDB stores a compact value like:

```json
{
  "sections": {
    "appearance": {
      "activeTheme": "midnight-navy",
      "updatedAt": "<publication timestamp>",
      "updatedBy": "<administrator email>"
    }
  }
}
```

- `GET /api/portfolio`: public portfolio data plus a safe `theme` identifier.
- `GET /api/content`: public case-study data plus a safe `theme` identifier.
- `GET /api/admin/portfolio/appearance`: authenticated active theme and publication metadata.
- `PATCH /api/admin/portfolio/appearance`: authenticated publication; accepts only `{ "themeId": "<approved ID>" }`.

The admin router applies the existing administrator authorization middleware. Arbitrary CSS is not accepted. Theme changes are recorded in the existing activity log. No credentials or private metadata are returned from public routes.

## Adding a theme

Add the stable identifier, name, description, and complete token set to `THEMES` in `frontend/src/lib/appearanceThemes.js`. The admin cards, preview, public token application, API validation, and completeness test consume that registry. Add a regression test and update this guide's table. Do not store palette copies in MongoDB.

## Deployment and verification

The feature uses the existing Express API, MongoDB connection, frontend assets, and Vercel routing. Deploy the initial code change through the existing deployment process. Later palette selections are MongoDB updates and do not require redeployment. No environment variables or external services are added.

Automated checks: run `npm test` and `npm run build` from the repository root. Manual browser checks should inspect all four published and preview states at 320, 375, 768, 1024, 1440, and 1920 pixels, especially the light Ivory hero/navigation, keyboard focus, and contrast. This guide should be updated with the actual results from the implementation run before release.

## Known limitations

The legacy emerald appearance is supported internally to preserve older content records but is not offered as a selectable new theme. The full-site preview frame requires the local/deployed API and published CMS data to be available, and it previews the public website at its current route content.
