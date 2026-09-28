import type { FacturaPdfPayload } from "../../../pdf/pdf-contracts.js";

type FacturaPdfItem = FacturaPdfPayload["items"][number];

/**
 * Minimal shape needed from a `Facturau` row (with `invcaruni` and `dispatchAsInvcaruni`
 * included) to build an invoice PDF line.
 */
export interface InvoiceLineSource {
  FUInvcaruniId: number;
  FUDispatchAsInvcaruniId: number | null;
  FUCantidad: unknown;
  FUVrUnitario: unknown;
  FUVrNeto: unknown;
  FUDescuento: unknown;
  invcaruni: { CKDescripcion: string };
  dispatchAsInvcaruni: { CKDescripcion: string } | null;
}

/**
 * The lines the invoice was issued with. Negative rows written by a credit note
 * with return carry `FUMovCXCId` and belong to that note, which the PDF lists
 * separately under the adjustments.
 */
export function issuedInvoiceLines<T extends { FUMovCXCId: number | null }>(
  lines: readonly T[],
): T[] {
  return lines.filter((line) => line.FUMovCXCId === null);
}

/**
 * Resolves each line's printed description (the dispatch-as substitute when set, otherwise
 * the real product) and merges lines that the client should see as one.
 *
 * Lines merge only when the effective product, unit price and discount all match, so the
 * printed `unitPrice * quantity` always reconciles with `amount` and the invoice total is
 * unchanged by merging. Rows that differ on price or discount stay separate.
 *
 * Decimal fields are compared as fixed-precision strings — never by object identity, since
 * Prisma returns `Decimal` instances.
 */
export function mergeInvoiceLines(
  lines: readonly InvoiceLineSource[],
): FacturaPdfItem[] {
  const merged: Array<{ key: string; item: FacturaPdfItem }> = [];
  const byKey = new Map<string, FacturaPdfItem>();

  for (const line of lines) {
    const effectiveProductId = line.FUDispatchAsInvcaruniId ?? line.FUInvcaruniId;
    const description =
      line.dispatchAsInvcaruni?.CKDescripcion ?? line.invcaruni.CKDescripcion;
    const unitPrice = Number(line.FUVrUnitario);
    const key = [
      effectiveProductId,
      unitPrice.toFixed(2),
      Number(line.FUDescuento).toFixed(2),
    ].join("|");

    const existing = byKey.get(key);
    if (existing) {
      existing.quantity += Number(line.FUCantidad);
      existing.amount += Number(line.FUVrNeto);
      continue;
    }

    const item: FacturaPdfItem = {
      amount: Number(line.FUVrNeto),
      description,
      index: 0, // assigned after merging, so numbering has no gaps
      quantity: Number(line.FUCantidad),
      unitPrice,
    };
    byKey.set(key, item);
    merged.push({ key, item });
  }

  return merged.map(({ item }, index) => ({ ...item, index: index + 1 }));
}
