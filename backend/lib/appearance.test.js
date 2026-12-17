import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_THEME_ID, LEGACY_THEME_ID, THEMES, getTheme, isThemeId, themeTokenStyle } from "../../frontend/src/lib/appearanceThemes.js";
import { PortfolioContent } from "../models/PortfolioContent.js";

const REQUIRED = ["primary", "primarySecondary", "accent", "pageBg", "surface", "surfaceMuted", "heading", "text", "textMuted", "heroText", "heroTextMuted", "navBg", "navText", "buttonBg", "buttonText", "secondaryBorder", "secondaryText", "border", "iconBg", "iconColor", "footerBg", "footerText", "footerMuted", "focusRing", "heroGradient", "darkSurface", "lightSurface", "hover", "active", "shadow"];

test("the four supported appearance IDs are stable and complete", () => {
  assert.deepEqual(THEMES.map(({ id }) => id), ["midnight-navy", "espresso-bronze", "ivory-navy", "burgundy-rose"]);
  for (const item of THEMES) {
    assert.equal(isThemeId(item.id), true);
    for (const key of REQUIRED) assert.ok(item[key], `${item.id} is missing ${key}`);
    for (const value of Object.values(themeTokenStyle(item.id))) assert.equal(typeof value, "string");
  }
  assert.equal(DEFAULT_THEME_ID, "midnight-navy");
});

test("theme validation rejects arbitrary IDs and resolves invalid public state safely", () => {
  assert.equal(isThemeId("blue-pink-custom-css"), false);
  assert.equal(isThemeId(LEGACY_THEME_ID), false);
  assert.equal(getTheme("invalid").id, DEFAULT_THEME_ID);
  assert.equal(getTheme(LEGACY_THEME_ID).id, LEGACY_THEME_ID);
});

test("appearance persists as a non-destructive section beside existing CMS fields", () => {
  const sections = { brand: { name: "Hotel PMS" }, plans: [{ id: "starter", emoji: "🌱" }], appearance: { activeTheme: "burgundy-rose", updatedBy: "admin@example.test" } };
  const saved = new PortfolioContent({ key: "hotel-pms", sections }).toObject();
  assert.equal(saved.sections.appearance.activeTheme, "burgundy-rose");
  assert.equal(saved.sections.brand.name, "Hotel PMS");
  assert.equal(saved.sections.plans[0].emoji, "🌱");
  assert.equal(new PortfolioContent({ key: "hotel-pms", sections: { brand: sections.brand } }).toObject().sections.appearance, undefined);
});
