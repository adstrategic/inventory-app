/**
 * How invoices move a purchase order's prices. Pure functions only, so they
 * can be tested without a database; the transaction side lives in
 * purchase-order.price-sync.ts.
 *
 * A PO line keeps a single unit price. Once a supplier invoice bills the line,
 * that price follows the invoice: the exact invoiced price in the usual case
 * (one invoice per line), or the quantity-weighted average when the line was
 * received in several deliveries invoiced at different prices. The price agreed
 * before the invoice is kept apart (POUValorUnitarioAcordado) so the system can
 * show it; the PDF never prints it.
 */

const round2 = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

/** One payable invoice line that bills a PO line. */
export interface InvoicedLine {
  /** Received quantity; null on SECONDARY service lines (counts as 1). */
  cantidad: number | null;
  vrUnitario: number;
  vrNeto: number;
}

/**
 * Unit price the invoices put on a PO line: Σ net ÷ Σ quantity, so that
 * price × quantity equals what was billed. Null when nothing is invoiced.
 */
export function computeInvoicedUnitPrice(
  lines: readonly InvoicedLine[],
): number | null {
  if (lines.length === 0) return null;
  const quantity = lines.reduce((sum, l) => sum + (l.cantidad ?? 1), 0);
  if (quantity <= 0) return null;
  const net = lines.reduce((sum, l) => sum + l.vrNeto, 0);
  return round2(net / quantity);
}

export interface PriceDecision {
  /** New POUValorUnitario. */
  price: number;
  /** New POUValorUnitarioAcordado. */
  agreed: number | null;
  /** The unit price itself moved. */
  priceChanged: boolean;
  /**
   * The invoice just registered billed this line at a price other than the
   * PO's, so the printed rows change and a new invoiced-prices PDF is due. An
   * invoice at the PO's price prints exactly what the current PDF shows.
   */
  needsNewPdf: boolean;
  /** Anything to write at all. */
  changed: boolean;
}

/**
 * What a PO line should hold after its invoices. The agreed price is captured
 * once, the first time any invoice bills a different price, and never
 * overwritten — even when an average happens to land back on it, so the
 * breakdown stays visible. A line that never had a price has nothing agreed to
 * remember.
 */
export function decidePurchaseOrderLinePrice(input: {
  current: number | null;
  agreed: number | null;
  /** Every non-voided invoice line billing this PO line, the new one included. */
  invoiced: readonly InvoicedLine[];
  /** The lines of the invoice being registered now (a subset of `invoiced`). */
  billedNow?: readonly Pick<InvoicedLine, "vrUnitario">[];
}): PriceDecision | null {
  const price = computeInvoicedUnitPrice(input.invoiced);
  if (price == null) return null;

  const current = input.current == null ? null : round2(input.current);
  const baseline = input.agreed ?? current;
  const billedDifferently =
    baseline != null &&
    input.invoiced.some((l) => round2(l.vrUnitario) !== round2(baseline));

  const agreed =
    input.agreed ?? (billedDifferently && current != null ? current : null);
  const priceChanged = current !== price;
  const needsNewPdf =
    priceChanged ||
    (input.billedNow ?? []).some((l) => round2(l.vrUnitario) !== current);

  return {
    price,
    agreed,
    priceChanged,
    needsNewPdf,
    changed: priceChanged || agreed !== input.agreed,
  };
}

/** One printed row of a PO line. Price and amount are null for a quantity
 * that has no price yet (open price), printed as "-". */
export interface PurchaseOrderRow {
  quantity: number;
  unitPrice: number | null;
  amount: number | null;
}

/**
 * Rows a PO line prints as, so each row matches what the supplier billed:
 * one row per invoiced price (quantities at the same price add up), plus the
 * quantity still to be invoiced at the line's current price. Rows at the same
 * price merge, so a line billed at a single price prints as one row, as before.
 * SECONDARY service lines (no quantity) are a single amount. A line with no
 * price (open price) prints its pending quantity with no price or amount.
 */
export function buildPurchaseOrderRows(item: {
  cantidad: number | null;
  precio: number | null;
  invoiced: readonly InvoicedLine[];
}): PurchaseOrderRow[] {
  if (item.cantidad == null) {
    return [{ quantity: 1, unitPrice: item.precio, amount: item.precio }];
  }

  const byPrice = new Map<number, { quantity: number; amount: number }>();
  const add = (unitPrice: number, quantity: number, amount: number) => {
    const key = round2(unitPrice);
    const row = byPrice.get(key) ?? { quantity: 0, amount: 0 };
    row.quantity += quantity;
    row.amount += amount;
    byPrice.set(key, row);
  };

  let invoicedQuantity = 0;
  for (const line of item.invoiced) {
    const quantity = line.cantidad ?? 0;
    invoicedQuantity += quantity;
    add(line.vrUnitario, quantity, line.vrNeto);
  }

  const rows: PurchaseOrderRow[] = [];
  const pending = round2(item.cantidad - invoicedQuantity);
  if (pending > 0 || item.invoiced.length === 0) {
    if (item.precio == null) {
      // Kept apart: an unknown price never merges into a priced row.
      rows.push({ quantity: pending, unitPrice: null, amount: null });
    } else {
      add(item.precio, pending, round2(pending * item.precio));
    }
  }

  return [
    ...Array.from(byPrice, ([unitPrice, row]) => ({
      quantity: round2(row.quantity),
      unitPrice,
      amount: round2(row.amount),
    })),
    ...rows,
  ];
}
