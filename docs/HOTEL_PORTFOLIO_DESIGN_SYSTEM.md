# Hotel Portfolio Design System

## Brand direction

Hospitality editorial design paired with a restrained enterprise interface. Use generous whitespace, strong hierarchy, calm surfaces, and product evidence. Hotel imagery supports the context; approved PMS screenshots remain the product proof.

## Tokens

Defined in `frontend/src/index.css`:

| Token | Value | Use |
|---|---|---|
| `--hotel-midnight` | `#071F1B` | Hero, footer, deepest surfaces |
| `--hotel-forest` | `#123C32` | Primary actions, active states |
| `--hotel-gold` | `#C9A96E` | Small premium accent, mark, focus |
| `--hotel-ivory` | `#F8F6F0` | Warm background |
| `--hotel-charcoal` | `#172720` | Main text |
| `--hotel-sage` | `#81978B` | Muted support text |
| `--hotel-border` | `#DCE5DC` | Dividers and card outlines |
| `--hotel-sans` | Inter Variable/system sans | Body, navigation, controls |
| `--hotel-display` | Georgia/system serif | Marketing headlines |
| `--hotel-container` | `1240px` | Main content width |
| `--hotel-radius` | `1.25rem` | Primary card radius |
| `--hotel-shadow` | `0 24px 70px -38px rgb(7 31 27 / .36)` | Elevated surfaces |

Champagne is an accent, never the primary text color on ivory. Use forest for text and controls on light surfaces. Check all text and focus combinations before adding new colors.

## Type scale and hierarchy

- Display headlines: Georgia, medium weight, tight tracking, fluid Tailwind sizing.
- Body and controls: Inter Variable; system sans fallback.
- Eyebrow labels: small uppercase text with moderate letter spacing; do not prepend code-like slashes.
- Keep body copy at readable sizes and line lengths; use `max-w-prose` or comparable constraints.
- Admin uses the same sans family for clarity and keeps the serif for welcome/editorial headings only.

## Surfaces and layout

- Alternate white, warm ivory, and deep emerald sections. Reserve full dark backgrounds for hero, conversion panels, and footer.
- Use `WRAP` (`max-w-7xl`, responsive side padding) on public sections and the 1240px token for shared content bounds.
- Use light sage borders, a restrained shadow, and consistent medium radii. Avoid repeated thick borders, glass effects, and blue glow shadows.
- Use responsive grids that collapse cleanly; screenshot previews must preserve their source aspect ratio.
- The hero can layer the staff dashboard and guest website views, but both keep containment, labels, and enough size to inspect.

## Controls and interaction

- Primary light-surface action: forest background with white text; hero action may use champagne background with midnight text.
- Secondary actions: transparent or white surface with a sage/forest border.
- Inputs have persistent labels, white backgrounds, sage borders, and visible focus rings.
- Active role/module states use forest fill; inactive states remain quiet and outlined.
- Menus and dialogs must close with Escape and retain clear keyboard focus.
- CTA destinations must use configured contact details or an honest contact section.

## Icons and imagery

- Prefer the existing SVG icon system in the admin. Keep stroke weights, visual sizes, and alignment consistent.
- Do not add decorative emoji to newly designed controls. CMS-saved emoji values remain user content unless explicitly edited.
- Use CMS screenshots by canonical key and exact device. No screenshot should be stretched to another device ratio.
- Treat empty states as compact guidance, not fake interface imagery.
- Only use approved hotel photography, customer marks, logos, testimonials, or video.

## Motion

- Reuse Framer Motion already installed. Favor short opacity/transform transitions and one-time section reveals.
- Avoid continuous motion in dense areas. Pause or remove decorative motion when reduced motion is requested.
- Do not make text or product content dependent on animation to become visible.

## Responsive conventions

- Validate at 320, 375, 390, 430, 768, 1024, 1280, 1440, and 1920px.
- Avoid fixed widths for brand labels and rotating copy. Clamp text and allow a natural wrap.
- Keep the mobile menu scrollable and full destinations discoverable.
- Make role lists scrollable or reflow them; keep touch targets comfortably sized.
- Give anchored sections clearance below sticky navigation.

## Admin distinction

The CMS is an editorial tool, not Hotel PMS operations software. Keep its backdrop warm neutral, surfaces white, navigation deep emerald, and actions forest green. Dashboard counts may describe content items or setup progress only. Never show fictional occupancy, revenue, guest, or reservation analytics.
