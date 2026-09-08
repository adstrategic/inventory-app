/**
 * A reception date is a calendar DAY, not an instant. The client sends the day
 * the user picked as local midnight serialised to ISO, and Prisma stores it in
 * a naive timestamp column, so every comparison here works on the UTC calendar
 * day — that is the field that survives the round-trip unchanged.
 */

/** Ordinal for a calendar day, so two dates can be compared without their time. */
const dayIndex = (d: Date): number =>
  Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());

/** Ordinal for a month, so a date can be compared against a period directly. */
const monthIndex = (d: Date): number =>
  d.getUTCFullYear() * 12 + d.getUTCMonth();

/** Same ordinal, from an accounting period's (mes, 2-digit ano). */
const periodMonthIndex = (mes: number, ano: number): number =>
  (2000 + ano) * 12 + (mes - 1);

export interface ReceptionDateContext {
  /** Day the goods are declared to have arrived. */
  receptionDate: Date;
  /** The purchase order's own date — goods cannot arrive before it was placed. */
  purchaseOrderDate: Date;
  /** Accounting period the reception's kardex entries will post to. */
  periodo: { mes: number; ano: number; label: string };
  /** Server "now"; anything on a later day is in the future. */
  now: Date;
}

/**
 * Validates the reception date of a package list against the three bounds the
 * form's calendar enforces, so a hand-rolled request cannot get past them:
 * not in the future, not before the purchase order, and inside the active
 * accounting period — which is the period the kardex entries post to, and is
 * never a closed one because closing is what makes a period unselectable.
 *
 * Returns null when the date is acceptable, or the message to reject it with.
 */
export const validateReceptionDate = ({
  receptionDate,
  purchaseOrderDate,
  periodo,
  now,
}: ReceptionDateContext): string | null => {
  const day = dayIndex(receptionDate);

  if (day > dayIndex(now)) {
    return "The reception date cannot be in the future; goods can only be received up to today.";
  }

  if (day < dayIndex(purchaseOrderDate)) {
    return `The reception date cannot be earlier than the purchase order date (${formatDay(purchaseOrderDate)}); goods cannot arrive before the order was placed.`;
  }

  if (monthIndex(receptionDate) !== periodMonthIndex(periodo.mes, periodo.ano)) {
    return `The reception date must fall inside the active period (${periodo.label}). Inventory cannot be registered in a closed or non-active month — switch the working period to the month the goods arrived in.`;
  }

  return null;
};

/** "2026-09-05", in UTC, matching how the day is compared above. */
const formatDay = (d: Date): string => d.toISOString().slice(0, 10);
