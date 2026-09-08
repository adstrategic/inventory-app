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
    totalWeightKg: weightOf(line),
    ...(line.dispatchAsInvcaruni
      ? { dispatchAsDescription: line.dispatchAsInvcaruni.CKDescripcion }
      : {}),
  }));
}

/**
 * Joins the lots behind a merged row, keeping first-appearance order and dropping the
 * "N/A" placeholder unless every source row lacked a lot.
 */
function joinLots(lots: readonly string[]): string {
  const distinct = [...new Set(lots)];
  const real = distinct.filter((lot) => lot !== "N/A");
  return real.length > 0 ? real.join(", ") : "N/A";
}

/**
 * Client copy: rows resolving to the same effective product are merged into one, summing
 * quantity and weight and listing the lots they came from. The real product name of a
 * substituted line never appears — only the description the client was promised.
 *
 * Merging cannot change `totalQuantity` / `totalWeightKg`, which are summed from the raw
 * rows: this only regroups the same numbers.
 */
export function buildClientLines(
  lines: readonly DispatchOrderLineSource[],
): DispatchOrderPdfItem[] {
  const order: number[] = [];
  const groups = new Map<
    number,
    { product: string; quantity: number; totalWeightKg: number; lots: string[] }
  >();

  for (const line of lines) {
    const effectiveProductId = line.DOUDispatchAsInvcaruniId ?? line.DOUInvcaruniId;
    const existing = groups.get(effectiveProductId);

    if (existing) {
      existing.quantity += quantityOf(line);
      existing.totalWeightKg += weightOf(line);
      existing.lots.push(lotOf(line));
      continue;
    }

    order.push(effectiveProductId);
    groups.set(effectiveProductId, {
      product:
        line.dispatchAsInvcaruni?.CKDescripcion ||
        line.invcaruni?.CKDescripcion ||
        "N/A",
      quantity: quantityOf(line),
      totalWeightKg: weightOf(line),
      lots: [lotOf(line)],
    });
  }

  return order.map((productId) => {
    const group = groups.get(productId)!;
    return {
      lot: joinLots(group.lots),
      product: group.product,
      quantity: group.quantity,
      totalWeightKg: group.totalWeightKg,
    };
  });
}
