/**
 * Centralized Theme Color Registry for CineTrack
 *
 * ALL colors are mapped to semantic CSS variable tokens.
 * Static hex (#...) or rgb/rgba codes are NEVER used in JSX/CSS.
 */

export const THEME_COLOR_VALUES = {
  light: {
    background: "220 20% 98%",
    foreground: "224 71.4% 4.1%",
    card: "0 0% 100%",
    cardForeground: "224 71.4% 4.1%",
    popover: "0 0% 100%",
    popoverForeground: "224 71.4% 4.1%",
    primary: "38 92% 50%",           // Electric Cinema Amber
    primaryForeground: "0 0% 100%",
    secondary: "220 14.3% 95.9%",
    secondaryForeground: "220.9 39.3% 11%",
    muted: "220 14.3% 95.9%",
    mutedForeground: "220 8.9% 46.1%",
    accent: "199 89% 48%",            // Cyber Cyan
    accentForeground: "0 0% 100%",
    destructive: "0 84.2% 60.2%",
    destructiveForeground: "210 20% 98%",
    border: "220 13% 91%",
    input: "220 13% 91%",
    ring: "38 92% 50%",
  },
  dark: {
    background: "224 71% 4%",         // Deep Midnight Obsidian
    foreground: "210 20% 98%",
    card: "224 65% 7%",
    cardForeground: "210 20% 98%",
    popover: "224 65% 7%",
    popoverForeground: "210 20% 98%",
    primary: "38 92% 50%",           // Radiant Cinema Amber
    primaryForeground: "224 71% 4%",
    secondary: "215 27.9% 16.9%",
    secondaryForeground: "210 20% 98%",
    muted: "215 27.9% 14%",
    mutedForeground: "217.9 10.6% 64.9%",
    accent: "199 89% 48%",            // Neon Cyber Cyan
    accentForeground: "224 71% 4%",
    destructive: "0 62.8% 30.6%",
    destructiveForeground: "210 20% 98%",
    border: "215 27.9% 16.9%",
    input: "215 27.9% 16.9%",
    ring: "38 92% 50%",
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

  // Brand & Accents
  primaryBtn: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondaryBtn: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  accentBadge: "bg-accent/15 text-accent border border-accent/30",
  destructiveBadge: "bg-destructive/15 text-destructive border border-destructive/30",

  // Borders & Dividers
  borderDefault: "border-border",
  borderInput: "border-input",
} as const;
