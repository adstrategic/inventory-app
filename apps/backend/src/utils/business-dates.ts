import { EstadoFactura } from "../generated/prisma/client.js";

/**
 * Business timezone for date-only comparisons (avoids UTC vs local mismatches).
 *
 * The users are US-based, so this is Eastern. It was America/Bogota, which sits
 * at UTC-5 year-round and therefore reads a UTC-4 instant as the *previous*
 * calendar day for the DST half of the year — the reason a payment registered
 * from Miami on the invoice's own issue date was rejected as backdated.
 *
 * Eastern is the correct single choice for every US zone: a browser's local
 * midnight serialises to 04:00-10:00Z, which is still the same calendar day in
 * America/New_York no matter which US zone the browser was in.
 *
 * This is a stopgap. A calendar date should not need a timezone to be read back
 * at all; the durable fix is to store these columns as `@db.Date` and stop
 * sending date-only values as instants.
 */
export const BUSINESS_TZ = "America/New_York";

/**
 * Timezone for invoice issue/due dates stored as UTC midnight (balance-invoice date picker).
 * Use when formatting or comparing those timestamps so the calendar day matches the DB.
 */
export const INVOICE_DATE_ONLY_TZ = "UTC";

/**
 * Returns calendar date YYYY-MM-DD in the given timezone (default BUSINESS_TZ).
 */
export function toDateStringInTimezone(
  date: Date,
  timeZone: string = BUSINESS_TZ,
): string {
  return date.toLocaleDateString("en-CA", { timeZone });
}

/**
 * Whole calendar days from `fromDate`'s calendar day to `toDate`'s calendar day in `timeZone`
 * (en-CA strings compared as dates). Non-negative.
 */
export function calendarDaysBetweenInTimezone(
  fromDate: Date,
  toDate: Date,
  timeZone: string = BUSINESS_TZ,
): number {
  const fromStr = toDateStringInTimezone(fromDate, timeZone);
  const toStr = toDateStringInTimezone(toDate, timeZone);
  const fromParts = fromStr.split("-").map(Number);
  const toParts = toStr.split("-").map(Number);
  const fy = fromParts[0]!;
  const fm = fromParts[1]!;
  const fd = fromParts[2]!;
  const ty = toParts[0]!;
  const tm = toParts[1]!;
  const td = toParts[2]!;
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.max(0, Math.floor((toUtc - fromUtc) / 86_400_000));
}

/** Short weekday in English for the calendar day in `timeZone` (e.g. "Mon", "Thu"). */
export function getWeekdayShortInTimezone(
  date: Date,
  timeZone: string = BUSINESS_TZ,
): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone,
  }).format(date);
}

export function isMondayOrThursdayInBusinessTz(date: Date): boolean {
  const w = getWeekdayShortInTimezone(date, BUSINESS_TZ);
  return w === "Mon" || w === "Thu";
}

export function isMondayInBusinessTz(date: Date): boolean {
  return getWeekdayShortInTimezone(date, BUSINESS_TZ) === "Mon";
}

/**
 * True when `asOf` falls on a calendar day strictly after the due date's calendar day in
 * `timeZone` (day boundaries at 00:00), so a due timestamp late in the day does not shorten
 * the grace period.
 */
export function isInvoicePastDue(
  dueDate: Date | string,
  asOf: Date = new Date(),
  timeZone: string = BUSINESS_TZ,
): boolean {
  const due = typeof dueDate === "string" ? new Date(dueDate) : dueDate;
  const dueStr = toDateStringInTimezone(due, timeZone);
  const asOfStr = toDateStringInTimezone(asOf, timeZone);
  return dueStr < asOfStr;
}

/**
 * Resolves invoice status when unvoiding: PAID if balance is zero, otherwise
 * ACTIVE or OVERDUE based on due date vs `asOf` (BUSINESS_TZ calendar days).
 */
export function resolveInvoiceStatusOnUnvoid(
  factura: { FGSaldo: number | unknown; FGFechaVencimiento: Date },
  asOf: Date = new Date(),
): EstadoFactura {
  if (Number(factura.FGSaldo) <= 0) {
    return EstadoFactura.PAID;
  }
  return isInvoicePastDue(factura.FGFechaVencimiento, asOf)
    ? EstadoFactura.OVERDUE
    : EstadoFactura.ACTIVE;
}

/**
 * Date as printed on documents, e.g. "December 8, 2026".
 * Without `timeZone` the calendar day is read in the server's own timezone.
 */
export function formatLongDate(date: Date | string, timeZone?: string): string {
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    timeZone,
    year: "numeric",
  }).format(typeof date === "string" ? new Date(date) : date);
}
