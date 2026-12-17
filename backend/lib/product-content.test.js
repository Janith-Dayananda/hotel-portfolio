import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_PROJECT, DEFAULT_SETTINGS } from "./defaults.js";
import { technologiesFromPortfolioStack } from "./content.js";
import { ABOUT, BRAND, canUseDemoPricing, CLIENTS, CMS_PLANS, COMPARE, DEMO_COMPARE, DEMO_PLANS, DEMO_PRICING_ENABLED, FAQ, GALLERY, HERO, PLANS, ROLES, STACK, TESTIMONIALS, VIDEOS, VOICE_VIDEOS } from "../../frontend/src/components/mobixa/portfolioData.js";
import { getPlanPrice } from "../../frontend/src/lib/pricing.js";
import { configuredEmojiOrNull } from "../../frontend/src/lib/emoji.js";
import { PortfolioContent } from "../models/PortfolioContent.js";
import { SECTIONS as portfolioSectionSchemas } from "../routes/portfolio.js";

test("root marketing defaults describe Hotel PMS without fabricated media, customers, or pricing", () => {
  assert.equal(BRAND.name, "Hotel PMS");
  assert.equal(HERO.headline, "Exceptional hospitality. Effortless operations.");
  assert.equal(HERO.rotating.length, 4);
  assert.equal(ROLES.length, 8);
  assert.deepEqual(ROLES.map((role) => role.id), ["customer", "admin", "staff", "manager", "finance", "housekeeping", "maintenance", "super_admin"]);
  assert.equal(ROLES.find((role) => role.id === "customer").modules.find((module) => module.title === "Hotel Discovery").shot, "customer-home");
  for (const items of [CLIENTS, GALLERY, CMS_PLANS, COMPARE, PLANS, TESTIMONIALS, VIDEOS, VOICE_VIDEOS]) assert.equal(items.length, 0);
  assert.equal(BRAND.email, "");
  assert.equal(BRAND.whatsapp, "");
});

test("Hotel PMS technology defaults use the reviewed MERN stack and keep optional integrations qualified", () => {
  const expected = [
    "React.js", "JavaScript", "React Router", "Axios", "CSS3", "Node.js", "Express.js", "MongoDB", "Mongoose", "REST API",
    "JWT Authentication", "bcrypt.js", "Chart.js", "XLSX / Excel Reporting", "PayHere Payment Integration*", "OpenAI SDK*",
  ];
  const actual = STACK.flatMap((group) => group.items.map(([, name]) => name));
  assert.deepEqual(actual, expected);
  assert.equal(STACK.length, 3);
  assert.equal(portfolioSectionSchemas.stack.parse(STACK).length, 3);
  assert.equal(DEFAULT_PROJECT.technologies.length, expected.length);
  assert.equal(DEFAULT_PROJECT.technologies.filter((item) => item.name.endsWith("*")).length, 2);
  assert.ok(!actual.some((name) => /PHP|Next\.js|Tailwind|Cloudinary|Vercel|Netlify|hosting/i.test(name)));
});

test("public case study technology cards follow the saved stack section without changing other project data", () => {
  const saved = [{ group: "CMS category", items: [["icon", "CMS-managed technology"]] }];
  assert.deepEqual(technologiesFromPortfolioStack(saved), [{ name: "CMS-managed technology", category: "CMS category" }]);
  assert.deepEqual(technologiesFromPortfolioStack(undefined), DEFAULT_PROJECT.technologies);
});

test("development pricing examples stay separate from production and calculate only explicit annual amounts", () => {
  assert.equal(DEMO_PRICING_ENABLED, false);
  assert.equal(canUseDemoPricing({ DEV: false, VITE_DEMO_PRICING: "true" }), false);
  assert.equal(canUseDemoPricing({ DEV: true, VITE_DEMO_PRICING: "false" }), false);
  assert.equal(canUseDemoPricing({ DEV: true, VITE_DEMO_PRICING: "true" }), true);
  assert.equal(DEMO_PLANS.find((plan) => plan.id === "essential").lkr, 14900);
  assert.equal(DEMO_PLANS.find((plan) => plan.id === "professional").annualLkr, 287040);
  assert.equal(DEMO_COMPARE.length, 12);
  assert.equal(FAQ.length, 8);
  const essentialAnnual = getPlanPrice(DEMO_PLANS[0], "annual", "lkr");
  assert.equal(essentialAnnual.effectiveMonthly, 11920);
  assert.equal(essentialAnnual.annualTotal, 143040);
  const enterprise = getPlanPrice(DEMO_PLANS[2], "annual", "lkr");
  assert.equal(enterprise.primary, "Custom pricing");
  assert.equal(getPlanPrice({ lkr: 1200, usd: null }, "annual", "lkr").primary, "Annual pricing on request");
});

test("pricing and FAQ CMS schemas accept old plans and optional approved annual fields", () => {
  const legacyPlan = { id: "legacy", emoji: "", name: "Existing plan", lkr: 1000, usd: null, for: "Existing customers", features: [] };
  const extendedPlan = { ...legacyPlan, id: "annual", annualLkr: 9600, annualUsd: null, description: "Optional compatible description" };
  assert.equal(portfolioSectionSchemas.plans.parse([legacyPlan]).length, 1);
  assert.equal(portfolioSectionSchemas.plans.parse([extendedPlan])[0].annualLkr, 9600);
  assert.equal(portfolioSectionSchemas.faq.parse(FAQ).length, 8);
});

test("pricing plan schema preserves independent Unicode emoji values", () => {
  const plans = [
    { id: "essential", emoji: "🌱", name: "Essential", lkr: 1000, usd: null, for: "Small hotels", features: [] },
    { id: "professional", emoji: "👩🏽‍💻", name: "Professional", lkr: 2000, usd: null, for: "Growing hotels", features: [] },
    { id: "enterprise", emoji: "👨‍👩‍👧‍👦", name: "Enterprise", lkr: null, usd: null, for: "Hotel groups", features: [] },
  ];
  assert.deepEqual(portfolioSectionSchemas.plans.parse(plans).map(({ emoji }) => emoji), plans.map(({ emoji }) => emoji));
  const serialized = new PortfolioContent({ key: "hotel-pms", sections: { plans } }).toObject();
  assert.deepEqual(serialized.sections.plans.map(({ emoji }) => emoji), plans.map(({ emoji }) => emoji));
  assert.equal(configuredEmojiOrNull("👩🏽‍💻"), "👩🏽‍💻");
  assert.equal(configuredEmojiOrNull("👨‍👩‍👧‍👦"), "👨‍👩‍👧‍👦");
  assert.equal(configuredEmojiOrNull("⚧️"), "⚧️");
  assert.equal(configuredEmojiOrNull("🇱🇰"), "🇱🇰");
  assert.equal(configuredEmojiOrNull("1️⃣"), "1️⃣");
  assert.equal(configuredEmojiOrNull("not an emoji 🌱"), null);
  assert.equal(configuredEmojiOrNull(""), null);
});

test("Brand & contact schema remains backward compatible with footer branding fields", () => {
  const legacyBrand = { ...BRAND };
  delete legacyBrand.footerName;
  delete legacyBrand.footerDescription;
  delete legacyBrand.footerCompanyLogo;
  delete legacyBrand.showFooterCompanyLogo;
  assert.equal(portfolioSectionSchemas.brand.parse(legacyBrand).name, BRAND.name);

  const configured = portfolioSectionSchemas.brand.parse({
    ...BRAND,
    footerName: "Serendib Sanctuary",
    footerDescription: "Intelligent Hotel Management. Exceptional Guest Experiences.",
    footerCompanyLogo: "https://res.cloudinary.com/example/image/upload/raxwo.png",
    showFooterCompanyLogo: true,
  });
  assert.equal(configured.footerName, "Serendib Sanctuary");
  assert.equal(configured.showFooterCompanyLogo, true);
  assert.match(configured.footerCompanyLogo, /^https:\/\//);
});

test("Product Facts validation preserves standard and multi-codepoint Unicode emoji", () => {
  const stats = [
    ["🏨", "18", "Business Modules"],
    ["👩🏽‍💻", "8", "Product User Roles"],
    ["⚧️", "1", "Connected Platform"],
    ["👨‍👩‍👧‍👦", "3", "Operational Dashboards"],
    ["📁", "2", "Financial Export Formats"],
    ["", "100%", "Role-Based Access"],
  ];
  assert.deepEqual(portfolioSectionSchemas.stats.parse(stats), stats);
});

test("case-study defaults use Hotel PMS facts and contain no commercial outcome claims", () => {
  assert.equal(DEFAULT_PROJECT.title, "Connecting Hotel Guest Journeys with Daily Operations");
  assert.match(DEFAULT_PROJECT.subtitle, /role-aware hotel platform/);
  assert.equal(DEFAULT_PROJECT.liveUrl, "");
  assert.equal(DEFAULT_PROJECT.outcomes.length, 0);
  assert.match(DEFAULT_SETTINGS.seoTitle, /^Hotel PMS/);
  assert.match(ABOUT.about, /modern hospitality management platform/);
  assert.doesNotMatch(ABOUT.about, /commercial product name|company profile are awaiting confirmation/i);
  assert.equal(ABOUT.values.length, 3);
});
