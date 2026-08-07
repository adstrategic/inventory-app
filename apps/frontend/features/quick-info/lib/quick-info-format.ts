import type {
  QuickInfoClientStatus,
  QuickInfoInvoiceStatus,
  QuickInfoLotStatus,
  QuickInfoSeverity,
  QuickInfoSupplierStatus,
} from "../types/quick-info-types";

/** `$624k` / `$1.2M` — the compact form the KPI tiles use. */
export function compactMoney(value: number): string {
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}$${Math.round(abs / 1_000)}k`;
  return `${sign}$${Math.round(abs)}`;
}

/** `+$117k` / `-$42k` — used where the sign carries meaning (net position). */
export function signedCompactMoney(value: number): string {
  return value >= 0 ? `+${compactMoney(value)}` : compactMoney(value);
}

/** `$77,390` — full precision for row-level amounts. */
export function fullMoney(value: number): string {
  return `$${Math.round(value).toLocaleString("en-US")}`;
}

export function compactUnits(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

/** `+18% vs last month`, or a neutral phrase when there is no baseline. */
export function deltaLabel(deltaPct: number | null): string {
  if (deltaPct === null) return "No sales last month";
  const sign = deltaPct >= 0 ? "+" : "";
  return `${sign}${deltaPct}% vs last month`;
}

/** ISO date → `13 Apr`. */
export function shortDate(iso: string | null): string {
  if (!iso) return "—";
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return "—";
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/** `23 Mar → 21 Apr`, or a dash when the period has no receptions. */
export function dateRangeLabel(
  start: string | null,
  end: string | null,
): string {
  if (!start || !end) return "No receptions";
  return `${shortDate(start)} → ${shortDate(end)}`;
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

// ── Semantic status → presentation ──────────────────────────────────
// The API sends the meaning; these maps decide how it looks.

type Tone = "red" | "amber" | "green" | "blue" | "neutral";

const TONE_DOT: Record<Tone, string> = {
  red: "bg-[#FF4757]",
  amber: "bg-[#FFD93D]",
  green: "bg-[#4CAF80]",
  blue: "bg-[#185FA5]",
  neutral: "bg-gray-400",
};

const TONE_BADGE: Record<Tone, string> = {
  red: "text-[#FF4757] bg-[#FFF5F5]",
  amber: "text-[#854F0B] bg-[#FFFBEB]",
  green: "text-[#1B5E3C] bg-[#EAF3DE]",
  blue: "text-[#185FA5] bg-[#E6F1FB]",
  neutral: "text-gray-500 bg-gray-100",
};

const TONE_TEXT: Record<Tone, string> = {
  red: "text-[#FF4757]",
  amber: "text-[#854F0B]",
  green: "text-[#1B5E3C]",
  blue: "text-[#185FA5]",
  neutral: "text-[#0A2E1E]",
};

const TONE_BAR: Record<Tone, string> = {
  red: "bg-[#FF4757]",
  amber: "bg-[#FFD93D]",
  green: "bg-[#4CAF80]",
  blue: "bg-[#185FA5]",
  neutral: "bg-gray-400",
};

export const dotClass = (tone: Tone) => TONE_DOT[tone];
export const badgeClass = (tone: Tone) => TONE_BADGE[tone];
export const textClass = (tone: Tone) => TONE_TEXT[tone];
export const barClass = (tone: Tone) => TONE_BAR[tone];

export const severityTone = (severity: QuickInfoSeverity): Tone =>
  severity === "critical" ? "red" : severity === "warning" ? "amber" : "green";

export const clientStatusTone = (status: QuickInfoClientStatus): Tone =>
  status === "overdue" ? "red" : status === "slow" ? "amber" : "green";

export const clientStatusLabel = (status: QuickInfoClientStatus): string =>
  status === "overdue" ? "at risk" : status === "slow" ? "slow" : "on time";

export const invoiceStatusTone = (status: QuickInfoInvoiceStatus): Tone =>
  status === "partial" ? "amber" : "red";

export const supplierStatusTone = (status: QuickInfoSupplierStatus): Tone =>
  status === "overdue" ? "red" : status === "dueSoon" ? "amber" : "blue";

export const supplierStatusLabel = (status: QuickInfoSupplierStatus): string =>
  status === "overdue" ? "overdue" : status === "dueSoon" ? "due soon" : "current";

export const lotStatusTone = (status: QuickInfoLotStatus): Tone =>
  status === "costed" ? "green" : "red";

export const lotStatusLabel = (status: QuickInfoLotStatus): string =>
  status === "costed" ? "costed" : "no cost";

/**
 * Debtor bars are ranked by how much of the balance is past due: fully overdue
 * reads red, partly overdue amber, current green.
 */
export function debtorTone(balance: number, overdueBalance: number): Tone {
  if (balance <= 0 || overdueBalance <= 0) return "green";
  const share = overdueBalance / balance;
  if (share >= 0.75) return "red";
  if (share > 0) return "amber";
  return "green";
}

/** Bar widths never collapse to nothing, so tiny rows stay visible. */
export const barWidth = (percentage: number, floor = 2): string =>
  `${Math.max(percentage, floor)}%`;
