/**
 * Centralized Theme Color Registry for CineTrack
 *
 * Cinema Editorial Design System (Light & Dark Modes).
 * ALL colors are mapped to semantic CSS variable tokens in globals.css.
 * Static hex (#...) or rgb/rgba codes are NEVER used in JSX/CSS.
 */

export const THEME_COLOR_VALUES = {
  light: {
    background: "43 22% 96%",
    foreground: "229 27% 8%",
    card: "0 0% 100%",
    cardForeground: "229 27% 8%",
    popover: "0 0% 100%",
    popoverForeground: "229 27% 8%",
    primary: "245 58% 51%",
    primaryForeground: "0 0% 100%",
    secondary: "43 18% 92%",
    secondaryForeground: "229 27% 12%",
    muted: "43 18% 92%",
    mutedForeground: "232 17% 35%",
    accent: "226 100% 97%",
    accentForeground: "245 58% 44%",
    destructive: "345 83% 41%",
    destructiveForeground: "0 0% 100%",
    success: "152 81% 96%",
    successForeground: "161 94% 24%",
    warning: "38 92% 90%",
    warningForeground: "28 85% 24%",
    info: "214 100% 97%",
    infoForeground: "224 76% 48%",
    border: "43 16% 86%",
    input: "43 16% 86%",
    ring: "245 58% 51%",
    editorial: "227 29% 6%",
    editorialForeground: "0 0% 98%",
  },
  dark: {
    background: "227 29% 6%",
    foreground: "225 22% 96%",
    card: "228 28% 10%",
    cardForeground: "225 22% 96%",
    popover: "228 28% 11%",
    popoverForeground: "225 22% 96%",
    primary: "234 89% 74%",
    primaryForeground: "227 29% 8%",
    secondary: "228 28% 15%",
    secondaryForeground: "225 22% 94%",
    muted: "228 28% 15%",
    mutedForeground: "227 17% 69%",
    accent: "239 84% 67% / 0.16",
    accentForeground: "234 89% 82%",
    destructive: "351 95% 71%",
    destructiveForeground: "0 0% 100%",
    success: "160 84% 39% / 0.16",
    successForeground: "156 72% 67%",
    warning: "35 65% 16%",
    warningForeground: "38 92% 74%",
    info: "217 91% 60% / 0.16",
    infoForeground: "213 94% 68%",
    border: "228 24% 19%",
    input: "228 24% 19%",
    ring: "234 89% 74%",
    editorial: "227 32% 4%",
    editorialForeground: "225 22% 96%",
  },
} as const;

/**
 * Standard semantic Tailwind color tokens for UI usage.
 * Use these constants or standard Tailwind utility classes directly.
 */
export const COLOR_TOKENS = {
  // Surfaces
  surface: "bg-background text-foreground",
  surfaceCard: "bg-card text-card-foreground border-border",
  surfacePopover: "bg-popover text-popover-foreground",
  surfaceMuted: "bg-muted text-muted-foreground",
  surfaceEditorial: "bg-editorial text-editorial-foreground",

  // Brand & Accents
  primaryBtn: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondaryBtn: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  accentBadge: "bg-accent text-accent-foreground border border-primary/25",
  successBadge: "bg-success text-success-foreground border border-success-foreground/20",
  warningBadge: "bg-warning text-warning-foreground border border-warning-foreground/20",
  infoBadge: "bg-info text-info-foreground border border-info-foreground/20",
  destructiveBadge:
    "bg-destructive/15 text-destructive border border-destructive/30",

  // Borders & Dividers
  borderDefault: "border-border",
  borderInput: "border-input",
} as const;
