/** Authoritative palette registry shared by the browser and backend validators. */
const theme = (id, name, description, colors) => {
  const lightHero = id === "ivory-navy";
  const semantic = {
    // Global surfaces and foregrounds
    secondarySurface: colors.surfaceMuted,
    elevatedSurface: colors.surface,
    secondaryText: colors.text,
    accentText: colors.accentText,
    divider: colors.border,
    link: colors.accentText,
    linkHover: lightHero ? colors.heading : colors.accent,
    onPrimary: lightHero ? "#FFFFFF" : colors.heroText,
    onAccent: colors.buttonText,
    onDark: colors.heroText,
    onLight: colors.heading,
    // Hero
    heroBackground: lightHero ? colors.pageBg : colors.primary,
    heroHeading: colors.heroText,
    heroDescription: colors.heroTextMuted,
    heroAccent: lightHero ? colors.accentText : colors.accent,
    heroEyebrowBg: lightHero ? colors.surfaceMuted : "rgba(255,255,255,.10)",
    heroEyebrowText: lightHero ? colors.accentText : colors.accent,
    heroBadgeBg: lightHero ? colors.primary : colors.primarySecondary,
    heroBadgeText: lightHero ? "#FFFFFF" : colors.heroText,
    heroBadgeBorder: lightHero ? colors.primary : colors.accent,
    // Navigation
    navBrandText: colors.navText,
    navLinkText: colors.navText,
    navHoverText: lightHero ? colors.heading : colors.accent,
    navActiveText: lightHero ? colors.heading : colors.accent,
    mobileMenuBg: lightHero ? colors.surface : colors.primarySecondary,
    mobileMenuText: lightHero ? colors.heading : colors.heroText,
    menuIcon: colors.navText,
    // Buttons and states
    primaryButtonBg: colors.buttonBg,
    primaryButtonText: colors.buttonText,
    buttonHoverText: colors.buttonText,
    primaryButtonHoverBg: colors.buttonHoverBg,
    primaryButtonHoverText: colors.buttonText,
    secondaryButtonBg: lightHero ? colors.surfaceMuted : colors.primarySecondary,
    secondaryButtonText: lightHero ? colors.heading : colors.heroText,
    secondaryButtonBorder: lightHero ? colors.controlBorder : colors.accent,
    secondaryButtonHoverBg: lightHero ? colors.primarySecondary : colors.darkSurface,
    secondaryButtonHoverText: "#FFFFFF",
    disabledButtonBg: "#E5E7EB",
    disabledButtonText: "#4B5563",
    // Cards
    cardBg: colors.surface,
    cardHeading: colors.heading,
    cardDescription: colors.text,
    cardMuted: colors.textMuted,
    cardBorder: colors.border,
    cardIconBg: colors.iconBg,
    cardIconText: colors.iconColor,
    cardAccent: colors.accentText,
    cardHoverBg: colors.surfaceMuted,
    // Tabs, toggles, badges, forms, menus, dialogs
    tabBg: colors.surfaceMuted,
    tabText: colors.text,
    activeTabBg: colors.buttonBg,
    activeTabText: colors.buttonText,
    toggleBg: colors.surfaceMuted,
    toggleText: colors.heading,
    selectedOptionBg: colors.buttonBg,
    selectedOptionText: colors.buttonText,
    badgeBg: colors.surfaceMuted,
    badgeText: colors.accentText,
    inputBg: colors.surface,
    inputText: colors.heading,
    inputPlaceholder: colors.textMuted,
    inputBorder: colors.controlBorder,
    dropdownBg: colors.surface,
    dropdownText: colors.heading,
    modalBg: colors.surface,
    modalText: colors.text,
    // Footer (dark on every theme)
    footerBrandText: colors.footerText,
    footerHeading: colors.footerText,
    footerDescription: colors.footerMuted,
    footerLink: colors.footerMuted,
    footerLinkHover: colors.accent,
    footerIcon: colors.accent,
    footerCopyright: colors.footerMuted,
    footerDivider: "rgba(255,255,255,.24)",
  };
  return { id, name, description, ...colors, ...semantic };
};

export const THEMES = [
  theme("midnight-navy", "Midnight Navy & Champagne Gold", "Premium luxury hospitality with a calm enterprise finish.", {
    primary: "#0C1628", primarySecondary: "#172B46", accent: "#D4B77F", accentText: "#806326", pageBg: "#F8F5EF", surface: "#FFFFFF", surfaceMuted: "#F2E9D7", heading: "#142238", text: "#536174", textMuted: "#647084", heroText: "#FFFFFF", heroTextMuted: "#BBC5D3", navBg: "#0C1628", navText: "#FFFFFF", buttonBg: "#D4B77F", buttonText: "#142238", buttonHoverBg: "#B49860", secondaryBorder: "#D4B77F", secondaryText: "#FFFFFF", border: "#DFE4EC", controlBorder: "#8995A7", iconBg: "#F2E9D7", iconColor: "#8B7040", footerBg: "#080C14", footerText: "#FFFFFF", footerMuted: "#BBC5D3", focusRing: "#806326", heroGradient: "linear-gradient(135deg,#0C1628 0%,#172B46 60%,#243955 100%)", darkSurface: "#0C1628", lightSurface: "#F8F5EF", hover: "#B49860", active: "#8B7040", shadow: "rgba(12,22,40,.16)"
  }),
  theme("espresso-bronze", "Espresso Brown & Bronze", "Warm boutique luxury with rich wood tones and soft bronze.", {
    primary: "#241B18", primarySecondary: "#49362D", accent: "#D2AD87", accentText: "#805A3B", pageBg: "#F6EFE8", surface: "#FFFDF9", surfaceMuted: "#E8D8C7", heading: "#35251E", text: "#6B5A50", textMuted: "#746157", heroText: "#FFF7ED", heroTextMuted: "#D2C2B7", navBg: "#241B18", navText: "#FFF7ED", buttonBg: "#D2AD87", buttonText: "#35251E", buttonHoverBg: "#B38B64", secondaryBorder: "#D2AD87", secondaryText: "#FFF7ED", border: "#E4D6C9", controlBorder: "#928178", iconBg: "#E8D8C7", iconColor: "#75533D", footerBg: "#1B1411", footerText: "#FFF7ED", footerMuted: "#D2C2B7", focusRing: "#805A3B", heroGradient: "linear-gradient(135deg,#241B18 0%,#49362D 65%,#684D3F 100%)", darkSurface: "#241B18", lightSurface: "#F6EFE8", hover: "#B38B64", active: "#75533D", shadow: "rgba(36,27,24,.16)"
  }),
  theme("ivory-navy", "Luxury Ivory & Royal Navy", "Bright, composed and contemporary, with a genuinely light hero.", {
    primary: "#F7F3EC", primarySecondary: "#E8DFD1", accent: "#BBA477", accentText: "#78643F", pageBg: "#FAF8F4", surface: "#FFFFFF", surfaceMuted: "#F0E8D8", heading: "#17263C", text: "#5E646E", textMuted: "#6B717B", heroText: "#17263C", heroTextMuted: "#5E646E", navBg: "#FAF8F4", navText: "#17263C", buttonBg: "#17263C", buttonText: "#FFFFFF", buttonHoverBg: "#0E1B2F", secondaryBorder: "#817969", secondaryText: "#17263C", border: "#DCD2BF", controlBorder: "#817969", iconBg: "#F0E8D8", iconColor: "#78643F", footerBg: "#101C2D", footerText: "#FFFFFF", footerMuted: "#C3CAD4", focusRing: "#78643F", heroGradient: "linear-gradient(135deg,#F7F3EC 0%,#FAF8F4 62%,#E8DFD1 100%)", darkSurface: "#101C2D", lightSurface: "#FAF8F4", hover: "#78643F", active: "#17263C", shadow: "rgba(23,38,60,.12)"
  }),
  theme("burgundy-rose", "Burgundy & Rose Gold", "Distinctive, intimate luxury with a refined rose-gold accent.", {
    primary: "#291722", primarySecondary: "#592A3D", accent: "#D8B5A1", accentText: "#795462", pageBg: "#F8F2EF", surface: "#FFFDFC", surfaceMuted: "#F0E4DE", heading: "#39232F", text: "#705D67", textMuted: "#75646D", heroText: "#FFF8F4", heroTextMuted: "#D2BCC7", navBg: "#291722", navText: "#FFF8F4", buttonBg: "#D8B5A1", buttonText: "#39232F", buttonHoverBg: "#B98E78", secondaryBorder: "#D8B5A1", secondaryText: "#FFF8F4", border: "#E7DAD5", controlBorder: "#94838B", iconBg: "#F0E4DE", iconColor: "#835D68", footerBg: "#211019", footerText: "#FFF8F4", footerMuted: "#D2BCC7", focusRing: "#795462", heroGradient: "linear-gradient(135deg,#291722 0%,#592A3D 65%,#713D52 100%)", darkSurface: "#291722", lightSurface: "#F8F2EF", hover: "#B98E78", active: "#835D68", shadow: "rgba(41,23,34,.16)"
  }),
];

export const DEFAULT_THEME_ID = "midnight-navy";
export const LEGACY_THEME_ID = "legacy-emerald";
export const LEGACY_THEME = theme(LEGACY_THEME_ID, "Classic Emerald", "Preserved appearance for existing installations.", {
  primary: "#071f1b", primarySecondary: "#123c32", accent: "#c9a96e", accentText: "#52655c", pageBg: "#ffffff", surface: "#ffffff", surfaceMuted: "#e8f1eb", heading: "#123c32", text: "#52655c", textMuted: "#52655c", heroText: "#ffffff", heroTextMuted: "#dce5dc", navBg: "#071f1b", navText: "#ffffff", buttonBg: "#c9a96e", buttonText: "#071f1b", buttonHoverBg: "#a88c55", secondaryBorder: "#c9a96e", secondaryText: "#ffffff", border: "#dce5dc", controlBorder: "#52655c", iconBg: "#e8f1eb", iconColor: "#123c32", footerBg: "#071f1b", footerText: "#ffffff", footerMuted: "#dce5dc", focusRing: "#52655c", heroGradient: "linear-gradient(135deg,#071f1b,#123c32)", darkSurface: "#071f1b", lightSurface: "#ffffff", hover: "#a88c55", active: "#123c32", shadow: "rgba(7,31,27,.16)"
});
export const isThemeId = (id) => THEMES.some((item) => item.id === id);
export const getTheme = (id) => THEMES.find((item) => item.id === id) ?? (id === LEGACY_THEME_ID ? LEGACY_THEME : THEMES[0]);
export const themeTokenStyle = (id) => {
  const t = getTheme(id);
  const names = ["primary", "primarySecondary", "accent", "accentText", "pageBg", "surface", "surfaceMuted", "secondarySurface", "elevatedSurface", "heading", "text", "secondaryText", "textMuted", "heroText", "heroTextMuted", "heroHeading", "heroDescription", "heroAccent", "heroEyebrowBg", "heroEyebrowText", "heroBadgeBg", "heroBadgeText", "heroBadgeBorder", "navBg", "navText", "navBrandText", "navLinkText", "navHoverText", "navActiveText", "mobileMenuBg", "mobileMenuText", "menuIcon", "buttonBg", "buttonText", "buttonHoverBg", "buttonHoverText", "primaryButtonBg", "primaryButtonText", "primaryButtonHoverBg", "primaryButtonHoverText", "secondaryButtonBg", "secondaryButtonText", "secondaryButtonBorder", "secondaryButtonHoverBg", "secondaryButtonHoverText", "disabledButtonBg", "disabledButtonText", "secondaryBorder", "border", "divider", "controlBorder", "iconBg", "iconColor", "footerBg", "footerText", "footerMuted", "footerBrandText", "footerHeading", "footerDescription", "footerLink", "footerLinkHover", "footerIcon", "footerCopyright", "footerDivider", "focusRing", "heroGradient", "darkSurface", "lightSurface", "hover", "active", "shadow", "cardBg", "cardHeading", "cardDescription", "cardMuted", "cardBorder", "cardIconBg", "cardIconText", "cardAccent", "cardHoverBg", "tabBg", "tabText", "activeTabBg", "activeTabText", "toggleBg", "toggleText", "selectedOptionBg", "selectedOptionText", "badgeBg", "badgeText", "inputBg", "inputText", "inputPlaceholder", "inputBorder", "dropdownBg", "dropdownText", "modalBg", "modalText", "onPrimary", "onAccent", "onDark", "onLight", "link", "linkHover", "heroBackground"];
  const colors = { "legacy-emerald": ["#101828", "#96702C"], "midnight-navy": ["#14233C", "#96702C"], "espresso-bronze": ["#30221B", "#A05A2C"], "ivory-navy": ["#14233C", "#176B91"], "burgundy-rose": ["#351C29", "#A34E64"] }[id] ?? [t.heading, t.accent];
  return { ...Object.fromEntries(names.map((name) => [`--theme-${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`, t[name]])), "--section-heading-primary": colors[0], "--section-heading-secondary": colors[1] };
};

export function contrastRatio(foreground, background) {
  const luminance = (hex) => {
    const channels = hex.replace("#", "").match(/.{2}/g).map((value) => parseInt(value, 16) / 255).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  };
  const a = luminance(foreground), b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function getThemeContrastPairs(t) {
  return [
    ["page text", t.text, t.pageBg], ["secondary page text", t.textMuted, t.pageBg], ["page heading", t.heading, t.pageBg], ["accent text on page", t.accentText, t.pageBg],
    ["card heading", t.cardHeading, t.cardBg], ["card description", t.cardDescription, t.cardBg], ["card muted text", t.cardMuted, t.cardBg], ["card accent", t.cardAccent, t.cardBg],
    ["hero heading", t.heroHeading, t.heroBackground], ["hero description", t.heroDescription, t.heroBackground], ["hero accent", t.heroAccent, t.heroBackground], ["hero eyebrow", t.heroEyebrowText, t.heroEyebrowBg], ["hero badge", t.heroBadgeText, t.heroBadgeBg],
    ["navigation links", t.navLinkText, t.navBg], ["navigation hover", t.navHoverText, t.navBg], ["mobile menu", t.mobileMenuText, t.mobileMenuBg],
    ["primary button", t.primaryButtonText, t.primaryButtonBg], ["primary button hover", t.primaryButtonHoverText, t.primaryButtonHoverBg], ["secondary button", t.secondaryButtonText, t.secondaryButtonBg], ["secondary button hover", t.secondaryButtonHoverText, t.secondaryButtonHoverBg],
    ["inactive tab", t.tabText, t.tabBg], ["active tab", t.activeTabText, t.activeTabBg], ["toggle", t.toggleText, t.toggleBg], ["selected option", t.selectedOptionText, t.selectedOptionBg], ["badge", t.badgeText, t.badgeBg],
    ["input text", t.inputText, t.inputBg], ["input placeholder", t.inputPlaceholder, t.inputBg], ["dropdown", t.dropdownText, t.dropdownBg], ["modal", t.modalText, t.modalBg],
    ["footer text", t.footerText, t.footerBg], ["footer muted text", t.footerMuted, t.footerBg], ["footer hover link", t.footerLinkHover, t.footerBg],
  ];
}
