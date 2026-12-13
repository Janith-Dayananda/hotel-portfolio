# Hotel Portfolio Visual and Interaction Checklist

Use this checklist in a browser with the existing CMS API available. Record screenshots and issues rather than assuming CSS source guarantees the rendered result.

## Viewports

Check each public route at **320, 375, 390, 430, 768, 1024, 1280, 1440, and 1920px**. Check `/admin/login`, `/admin`, `/admin/portfolio`, `/admin/activity`, and `/admin/settings` at phone, tablet, and desktop widths.

At every width verify:

- [ ] No horizontal page overflow or clipped text.
- [ ] Header brand remains one line; logo/name does not collide with navigation.
- [ ] Hero headline, rotating line, screenshot overlap, and both CTAs remain visible and readable.
- [ ] Screenshots keep their aspect ratio and meaningful UI is not excessively cropped.
- [ ] Section anchors land below the sticky header.
- [ ] Admin form labels, fields, helper text, save/reset controls, tables, and preview remain usable.

## Public interactions

- [ ] Header desktop has one demo CTA and the reduced primary links.
- [ ] Mobile menu opens/closes, closes on Escape and link selection, and restores body scrolling.
- [ ] All secondary public sections remain discoverable from mobile navigation or footer.
- [ ] Hero headline, secondary CTA, and CMS hero overrides render correctly.
- [ ] Empty/approved screenshots load. Replace an uploaded image while the page is open and confirm previews refresh.
- [ ] Hero `staff-dashboard` and `customer-home` use the exact PC device images.
- [ ] Customer role → Hotel Discovery reuses the `customer-home` screenshot.
- [ ] Role selection works for all eight roles; change module selection within every role.
- [ ] Desktop/tablet/mobile selectors load only exact-device media. A missing asset shows a labelled fallback without stretching desktop media.
- [ ] Product workflow can be selected and has no implied automatic payment/housekeeping transition.
- [ ] Gallery category filters, lightbox open/close, arrows, Escape, and focus behavior work with approved media.
- [ ] Video section appears only when approved content exists and playback controls work.
- [ ] Pricing empty state and approved plan/compare data render without fabricated amounts.
- [ ] Feedback section appears only for configured testimonials or voice videos.
- [ ] Demo form validates, disables without an approved email, opens a draft with the right destination, and does not claim a lead was stored.
- [ ] WhatsApp appears only for a configured number and opens the correctly normalized destination.
- [ ] Footer name/logo match the configured root brand.
- [ ] `/case-study` displays current Project/Settings content and no invented outcomes.

## Admin interactions

- [ ] Existing administrator can sign in; no credentials have been reset.
- [ ] Sidebar brand matches the configured root brand when the portfolio API responds.
- [ ] Dashboard shows content/setup counts only and live-site/edit links work.
- [ ] Website content tabs load; save and Restore Original retain existing behavior.
- [ ] Admin live preview shows the redesigned public site and updates after a saved change.
- [ ] Screenshot key/device selection, replacement, upload progress, deletion confirmation, and feedback all work.
- [ ] Existing client/gallery/testimonial/video CMS items remain accessible.
- [ ] Activity list/search and settings/password update remain functional.
- [ ] Logout ends the current session and redirects to login.

## Accessibility and motion

- [ ] Keyboard focus is visible on every link, button, tab, menu, input, and dialog control.
- [ ] Role selection has an accessible name and selected state; test keyboard interaction.
- [ ] Images have useful alt text; decorative marks are hidden from screen readers.
- [ ] Menu, lightbox, and form validation can be used without a pointer.
- [ ] `prefers-reduced-motion` removes decorative animation without hiding content.
- [ ] Check contrast for hero secondary text, champagne accents, badges, placeholders, and muted admin states.

## Build and data safety

- [x] `npm test` — 6 passed, 0 failed (most recent redesign build).
- [x] `npm --prefix frontend run build` — passed (most recent redesign build).
- [ ] Run browser visual checks and optionally Lighthouse; record actual results only.
- [ ] Confirm root content and media still use the `hotel-pms` namespace in an authorized staging environment.
- [ ] Confirm no live database or Cloudinary mutation was part of visual verification.
