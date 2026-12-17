// Names, help text and icons for everything an admin can edit, shared by the dashboard and the content screen.
export const META = {
  brand: ["Brand & contact", "Product identity, footer branding and company logo, approved contact details, and root marketing page metadata.", "info"],
  hero: ["Home headline", "Headline, intro, rotating workflow lines, and call to action labels at the top of the Hotel PMS marketing site.", "text"],
  stats: ["Product facts", "Source-verified product statistics shown under the overview. Avoid customer or commercial performance claims.", "chart"],
  plans: ["Pricing plans", "Enter approved monthly and optional annual LKR/USD prices only. Development demonstration prices are never the CMS fallback.", "tag"],
  compare: ["Package comparison", "Comparison rows for approved package capabilities. Do not describe illustrative allocations as enforced entitlements.", "grid"],
  faq: ["Commercial FAQ", "Edit product-supported answers. Avoid unapproved promises about trials, refunds, service levels, or delivery timelines.", "content"],
  why: ["Platform benefits", "Source-supported product benefits shown on the marketing site.", "check"],
  stack: ["Tech stack", "Manage the Hotel PMS technologies shown publicly. PayHere and OpenAI availability is configuration-dependent; use Load corrected stack to stage reviewed defaults.", "grid"],
  about: ["About the product", "Customer-facing product introduction, story, mission, and vision content.", "users"],
  roles: ["Product roles and workspaces", "The eight product user role values, their supported features, highlights, and workflow steps.", "content"],
  client: ["Hotel and customer logos", "Only add logos for organizations approved for public attribution.", "users"],
  gallery: ["Hotel PMS gallery", "Approved synthetic product screenshots or authorized hotel imagery.", "image"],
  screen: ["Product screenshots", "Upload separate PC, tablet, and mobile screenshots. Missing device screenshots remain placeholders.", "image"],
  testimonial: ["Approved testimonials", "Publish only verified customer feedback with authorized attribution.", "quote"],
  video: ["Demonstration videos", "Approved YouTube product demonstrations with optional workflow steps.", "video"],
  voice: ["Customer voice videos", "Publish only approved customer recordings and attributions.", "video"],
};

export const GROUPS = [
  ["Marketing content", ["brand", "hero", "stats", "plans", "compare", "faq", "why", "stack", "about", "roles"]],
  ["Photos & videos", ["client", "gallery", "screen", "testimonial", "video", "voice"]],
];

/** Colour for an activity-log action: created, removed, signed in/out, or edited. */
export const actionTone = (action = "") =>
  /delet|remov/.test(action) ? "red" : /creat|add/.test(action) ? "green" : /login|logout/.test(action) ? "slate" : "blue";
