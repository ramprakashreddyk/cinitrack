export const CURRENCY_OPTIONS = [
  { value: "INR", label: "INR (₹)" },
  { value: "USD", label: "USD ($)" },
  { value: "EUR", label: "EUR (€)" },
  { value: "GBP", label: "GBP (£)" },
  { value: "JPY", label: "JPY (¥)" },
  { value: "KRW", label: "KRW (₩)" },
] as const;

const SUFFIX_MULTIPLIERS: Record<string, number> = {
  k: 1_000,
  l: 100_000,
  lac: 100_000,
  lacs: 100_000,
  lakh: 100_000,
  lakhs: 100_000,
  m: 1_000_000,
  mn: 1_000_000,
  cr: 10_000_000,
  crore: 10_000_000,
  crores: 10_000_000,
  b: 1_000_000_000,
  bn: 1_000_000_000,
};

/**
 * Parses shorthand amounts like "40cr", "30l", "3k", "120m", or plain numbers.
 * Returns null for empty strings, or NaN for invalid inputs.
 */
export function parseCompactAmount(raw: string): number | null {
  const cleaned = raw.trim().replace(/,/g, "").toLowerCase();
  if (!cleaned) return null;

  const match = cleaned.match(/^(\d+(?:\.\d+)?)\s*([a-z]*)$/);
  if (!match) return Number.NaN;

  const num = Number(match[1]);
  if (!Number.isFinite(num) || num < 0) return Number.NaN;

  const suffix = match[2];
  if (!suffix) return Math.round(num);

  const mult = SUFFIX_MULTIPLIERS[suffix];
  if (!mult) return Number.NaN;

  return Math.round(num * mult);
}

/**
 * Formats a numeric amount into a clean shorthand string for form inputs
 * (e.g. 400000000 INR -> "40Cr", 3000000 INR -> "30L", 3000 -> "3K").
 */
export function formatCompactInput(
  amount?: number | null,
  currency?: string | null
): string {
  if (amount == null || !Number.isFinite(amount) || amount <= 0) return "";
  const code = (currency || "USD").toUpperCase();

  if (code === "INR") {
    if (amount >= 10_000_000) {
      const v = amount / 10_000_000;
      return `${Number.isInteger(v) ? v : v.toFixed(2).replace(/\.?0+$/, "")}Cr`;
    }
    if (amount >= 100_000) {
      const v = amount / 100_000;
      return `${Number.isInteger(v) ? v : v.toFixed(2).replace(/\.?0+$/, "")}L`;
    }
    if (amount >= 1_000) {
      const v = amount / 1_000;
      return `${Number.isInteger(v) ? v : v.toFixed(2).replace(/\.?0+$/, "")}K`;
    }
    return String(amount);
  }

  if (amount >= 1_000_000_000) {
    const v = amount / 1_000_000_000;
    return `${Number.isInteger(v) ? v : v.toFixed(2).replace(/\.?0+$/, "")}B`;
  }
  if (amount >= 1_000_000) {
    const v = amount / 1_000_000;
    return `${Number.isInteger(v) ? v : v.toFixed(2).replace(/\.?0+$/, "")}M`;
  }
  if (amount >= 1_000) {
    const v = amount / 1_000;
    return `${Number.isInteger(v) ? v : v.toFixed(2).replace(/\.?0+$/, "")}K`;
  }
  return String(amount);
}

/**
 * Formats a numeric amount for display (e.g. "₹40 Cr", "₹30 L", "₹3K", "$120M").
 */
export function formatCompactCurrency(
  amount?: number | null,
  currency?: string | null
): string | null {
  if (!amount || amount <= 0) return null;
  const code = (currency || "USD").toUpperCase();
  if (code === "INR") {
    if (amount >= 10_000_000) {
      const v = amount / 10_000_000;
      return `₹${Number.isInteger(v) ? v : v.toFixed(1)} Cr`;
    }
    if (amount >= 100_000) {
      const v = amount / 100_000;
      return `₹${Number.isInteger(v) ? v : v.toFixed(1)} L`;
    }
    if (amount >= 1_000) {
      const v = amount / 1_000;
      return `₹${Number.isInteger(v) ? v : v.toFixed(1)}K`;
    }
    return `₹${amount.toLocaleString("en-IN")}`;
  }
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(amount);
  } catch {
    return `${code} ${amount.toLocaleString()}`;
  }
}
