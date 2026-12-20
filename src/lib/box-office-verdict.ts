import { COLOR_TOKENS } from "@/constants/colors";
import type { BoxOfficeVerdict } from "@/types";

export const BOX_OFFICE_VERDICT_OPTIONS: {
  value: BoxOfficeVerdict;
  label: string;
}[] = [
  { value: "BLOCKBUSTER", label: "Blockbuster" },
  { value: "SUPER_HIT", label: "Super Hit" },
  { value: "HIT", label: "Hit" },
  { value: "AVERAGE", label: "Average" },
  { value: "FLOP", label: "Flop" },
];

export function getVerdictStyle(verdict?: BoxOfficeVerdict | null): {
  label: string;
  badgeClass: string;
  stripClass: string;
  cardBorderClass: string;
} | null {
  switch (verdict) {
    case "BLOCKBUSTER":
      return {
        label: "Blockbuster",
        badgeClass: "bg-primary text-primary-foreground border-transparent",
        stripClass: "bg-primary",
        cardBorderClass: "border-primary/50 bg-primary/[0.03]",
      };
    case "SUPER_HIT":
      return {
        label: "Super Hit",
        badgeClass: COLOR_TOKENS.successBadge,
        stripClass: "bg-success-foreground",
        cardBorderClass: "border-success-foreground/35 bg-success/15",
      };
    case "HIT":
      return {
        label: "Hit",
        badgeClass: COLOR_TOKENS.infoBadge,
        stripClass: "bg-info-foreground",
        cardBorderClass: "border-info-foreground/35 bg-info/15",
      };
    case "AVERAGE":
      return {
        label: "Average",
        badgeClass: COLOR_TOKENS.warningBadge,
        stripClass: "bg-warning-foreground",
        cardBorderClass: "border-warning-foreground/35 bg-warning/15",
      };
    case "FLOP":
      return {
        label: "Flop",
        badgeClass: COLOR_TOKENS.destructiveBadge,
        stripClass: "bg-destructive",
        cardBorderClass: "border-destructive/40 bg-destructive/[0.04]",
      };
    default:
      return null;
  }
}
