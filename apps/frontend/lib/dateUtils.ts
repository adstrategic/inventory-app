/**
 * Combines user-selected date with current time in UTC.
 * Used so the stored timestamp keeps the user's chosen date while having time precision for FIFO.
 */
export function combineDateWithCurrentTimeUTC(selectedDate: Date): Date {
  const now = new Date(selectedDate);
  now.setHours(0, 0, 0, 0);

  return now;
}

/**
 * Normalizes a date to date-only (midnight local time) for comparison.
 * Use when comparing dates without time (e.g. "invoice created on 2025-02-01").
 */
export function toDateOnly(d: Date): Date {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

/** Floor for the day matchers below, matching the literal they replace. */
const MIN_PICKABLE_DATE = new Date("1900-01-01");

/**
 * Day matcher for a date that cannot be in the future.
 *
 * Compares calendar days, so "today" stays selectable for the whole day. The
 * inline `date > new Date()` this replaces compared instants, and only worked
 * because react-day-picker hands over days at local midnight.
 *
 * This is also the ONLY bound on payment / credit note / debit note dates, on
 * both the receivable (MOVCXC) and payable (MOVCXP) sides. They deliberately
 * have no lower bound tied to the invoice: money and adjustments can legitimately
 * predate the invoice — a payment taken up front as part of a negotiation, or a
 * note agreed before the invoice was raised. Only the future is refused.
 */
export function disableFutureDates(date: Date): boolean {
  return toDateOnly(date) > toDateOnly(new Date()) || date < MIN_PICKABLE_DATE;
}
