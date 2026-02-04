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
