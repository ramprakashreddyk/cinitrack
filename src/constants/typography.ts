/**
 * Centralized Typography Scale & Semantic Text Presets for CineTrack
 *
 * ALL text sizes must follow standard Tailwind scale.
 * Arbitrary text-[..px] are strictly forbidden.
 */

export const TYPOGRAPHY = {
  // Page & Hero Headings
  hero: "font-display text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl",
  h1: "font-display text-3xl font-extrabold tracking-tight sm:text-4xl",
  h2: "font-display text-2xl font-bold tracking-tight sm:text-3xl",
  h3: "font-display text-xl font-semibold tracking-tight sm:text-2xl",
  h4: "font-display text-lg font-semibold tracking-tight",

  // Subtitles & Leads
  lead: "text-lg text-muted-foreground font-normal leading-relaxed sm:text-xl",
  subheading: "text-base font-medium text-muted-foreground",

  // Body & Paragraphs
  body: "text-base font-normal leading-relaxed text-foreground",
  bodySm: "text-sm font-normal leading-normal text-muted-foreground",
  bodyXs: "text-xs font-normal leading-normal text-muted-foreground",

  // Labels & Form Elements
  label: "text-sm font-medium leading-none text-foreground",
  input: "text-sm font-normal text-foreground placeholder:text-muted-foreground",

  // Badges & Microcopy
  badge: "text-xs font-semibold uppercase tracking-wider",
  meta: "text-xs font-medium text-muted-foreground",
  code: "font-mono text-xs text-foreground bg-muted px-1.5 py-0.5 rounded",
} as const;

export type TypographyVariant = keyof typeof TYPOGRAPHY;
