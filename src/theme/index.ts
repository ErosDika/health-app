/** FitBoard 2026 — Premium dark fitness design system */
export const colors = {
  bg: "#050816",
  bgElevated: "#070A12",
  card: "#101624",
  cardSecondary: "#151C2E",
  surface: "#101624",
  cardHover: "#151C2E",
  border: "rgba(255,255,255,0.08)",
  borderLight: "rgba(255,255,255,0.12)",
  proteinBorder: "rgba(34,197,94,0.28)",
  text: "#FFFFFF",
  textSecondary: "#94A3B8",
  textMuted: "#64748B",
  accent: "#22C55E",
  accentHover: "#16A34A",
  accentBlue: "#3B82F6",
  accentOrange: "#F97316",
  calories: "#F59E0B",
  protein: "#22C55E",
  carbs: "#3B82F6",
  fat: "#A855F7",
  water: "#38BDF8",
  success: "#22C55E",
  danger: "#EF4444",
  warning: "#F59E0B",
  overlay: "rgba(0,0,0,0.75)",
  proteinTint: "rgba(34,197,94,0.12)",
  dangerTint: "rgba(239,68,68,0.12)",
  successTint: "rgba(34,197,94,0.12)",
  gradientStart: "#0A1628",
  gradientEnd: "#050816",
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32, huge: 40 };
export const radius = { sm: 12, md: 16, lg: 20, xl: 24, xxl: 28, pill: 999, full: 999 };
export const layout = {
  maxContentWidth: 1100,
  screenPadding: 16,
  screenPaddingDesktop: 28,
  sidebarWidth: 260,
  bottomNavHeight: 72,
  minTapTarget: 44,
};

export const fonts = {
  display: "System",
  displayFallback: "Georgia, serif",
  body: "System",
  bodyFallback: "-apple-system, BlinkMacSystemFont, sans-serif",
  mono: "monospace",
  monoFallback: "monospace",
};

export const typography = {
  hero: { fontSize: 38, fontWeight: "800" as const, letterSpacing: -1.2, lineHeight: 44 },
  h1: { fontSize: 28, fontWeight: "700" as const, lineHeight: 34 },
  h2: { fontSize: 20, fontWeight: "700" as const, lineHeight: 26 },
  h3: { fontSize: 16, fontWeight: "600" as const, lineHeight: 22 },
  body: { fontSize: 15, fontWeight: "400" as const, lineHeight: 22 },
  caption: { fontSize: 13, fontWeight: "500" as const, lineHeight: 18 },
  micro: { fontSize: 11, fontWeight: "600" as const, letterSpacing: 0.6 },
  stat: { fontSize: 40, fontWeight: "800" as const, letterSpacing: -1 },
  statMd: { fontSize: 28, fontWeight: "800" as const },
};

export const typeScale = {
  displayHero: typography.hero,
  h1: typography.h1,
  h2: typography.h2,
  h3: typography.h3,
  body: typography.body,
  caption: typography.caption,
  micro: typography.micro,
  label: typography.caption,
  tracked: { fontSize: 14, fontWeight: "600" as const },
  trackedLarge: typography.stat,
  heading: typography.h2,
};

export const shadows = {
  card: { shadowColor: "#000", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 24, elevation: 8 },
  cardHover: { shadowColor: "#000", shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.5, shadowRadius: 32, elevation: 12 },
  glow: { shadowColor: "#22C55E", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.25, shadowRadius: 20, elevation: 4 },
};
