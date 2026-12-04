import type { DispatchOrderPdfPayload } from "../../../pdf/pdf-contracts.js";

type DispatchOrderPdfItem = DispatchOrderPdfPayload["items"][number];

/**
 * Minimal shape needed from a `DispatchOrderU` row (with `invcaruni` and
 * `dispatchAsInvcaruni` included) to build a dispatch order PDF line.
 */
export interface DispatchOrderLineSource {
  DOUInvcaruniId: number;
  DOUDispatchAsInvcaruniId: number | null;
  DOULote: string | null;
  DOUCantidad: unknown;
  DOUPallets?: unknown;
  DOUPesoTotalKg?: unknown;
  invcaruni: { CKDescripcion: string } | null;
  dispatchAsInvcaruni: { CKDescripcion: string } | null;
}

function lotOf(line: DispatchOrderLineSource): string {
  return line.DOULote?.toString() || "N/A";
}

function quantityOf(line: DispatchOrderLineSource): number {
  return Number(line.DOUCantidad);
}

const UNITS_PER_PALLET = 70;

/** The pallets typed on the line or, when left empty, quantity / 70. */
function palletsOf(line: DispatchOrderLineSource): number {
  return line.DOUPallets != null
    ? Number(line.DOUPallets)
    : quantityOf(line) / UNITS_PER_PALLET;
}

export function sumPallets(lines: readonly DispatchOrderLineSource[]): number {
  return lines.reduce((total, line) => total + palletsOf(line), 0);
}

function weightOf(line: DispatchOrderLineSource): number {
  return Number(line.DOUPesoTotalKg ?? 0);
}

/**
 * Warehouse copy: one row per stored line, naming the product the picker must physically
 * take, annotated with the description it will be dispatched under when substituted.
 */
export function buildWarehouseLines(
  lines: readonly DispatchOrderLineSource[],
): DispatchOrderPdfItem[] {
  return lines.map((line) => ({
    lot: lotOf(line),
    product: line.invcaruni?.CKDescripcion || "N/A",
    quantity: quantityOf(line),
    pallets: palletsOf(line),
    totalWeightKg: weightOf(line),
    ...(line.dispatchAsInvcaruni
      ? { dispatchAsDescription: line.dispatchAsInvcaruni.CKDescripcion }
      : {}),
  }));
}

/**
 * Client copy: rows resolving to the same effective product AND the same lot are merged
 * into one, summing quantity and weight. Keying on the lot (not just the product) keeps
 * each lot on its own line, so the client — and the warehouse picking against this copy —
 * can see how much of each lot ships. The real product name of a substituted line never
 * appears: only the description the client was promised.
 *
 * A substitution that ships under the dispatched product on the same lot still merges
 * (its real name stays hidden); a substitution on a different lot stays as its own row,
 * still printed under the promised description.
 *
 * Merging cannot change `totalQuantity` / `totalWeightKg`, which are summed from the raw
 * rows: this only regroups the same numbers.
 */
export function buildClientLines(
  lines: readonly DispatchOrderLineSource[],
): DispatchOrderPdfItem[] {
  const order: string[] = [];
  const groups = new Map<
    string,
    {
      product: string;
      quantity: number;
      pallets: number;
      totalWeightKg: number;
      lot: string;
    }
  >();

  for (const line of lines) {
    const effectiveProductId = line.DOUDispatchAsInvcaruniId ?? line.DOUInvcaruniId;
    const lot = lotOf(line);
    const key = `${effectiveProductId}|${lot}`;
    const existing = groups.get(key);

    if (existing) {
      existing.quantity += quantityOf(line);
      existing.pallets += palletsOf(line);
      existing.totalWeightKg += weightOf(line);
      continue;
    }

    order.push(key);
    groups.set(key, {
      product:
        line.dispatchAsInvcaruni?.CKDescripcion ||
        line.invcaruni?.CKDescripcion ||
        "N/A",
      quantity: quantityOf(line),
      pallets: palletsOf(line),
      totalWeightKg: weightOf(line),
      lot,
    });
  }

  return order.map((key) => {
    const group = groups.get(key)!;
    return {
      lot: group.lot,
      product: group.product,
      quantity: group.quantity,
      pallets: group.pallets,
      totalWeightKg: group.totalWeightKg,
    };
  });
}
