const MONEY_OPTIONS = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
} as const;

/** `1234.5` → `"$1,234.50"`. */
export const formatMoney = (value: number): string =>
  `$${value.toLocaleString(undefined, MONEY_OPTIONS)}`;

/** Inline style for the monospace numeric treatment used across both dashboards. */
export const MONO_FONT_STYLE = {
  fontFamily: '"JetBrains Mono", monospace',
} as const;
