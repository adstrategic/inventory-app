/**
 * A purchase order can end up with several archived PDFs: the one from the
 * first issue, one per re-issue, and one each time an invoice changes its
 * prices. The suffix in the file name says which is which:
 *
 *   purchase-order-1389.pdf                  issued
 *   purchase-order-1389-reissued.pdf         re-issued after editing its items
 *   purchase-order-1389-invoiced-prices.pdf  regenerated after an invoice
 *                                            billed different prices
 */

export type PurchaseOrderPdfKind = "ISSUED" | "REISSUED" | "INVOICED_PRICES";

const SUFFIX: Record<PurchaseOrderPdfKind, string | undefined> = {
  ISSUED: undefined,
  REISSUED: "reissued",
  INVOICED_PRICES: "invoiced-prices",
};

/** Which PDF a PURCHASE_ORDER_ISSUED outbox event produces, from its payload. */
export function purchaseOrderPdfKind(payload: unknown): PurchaseOrderPdfKind {
  const p = (typeof payload === "object" && payload !== null ? payload : {}) as {
    reissue?: unknown;
    reason?: unknown;
  };
  if (p.reason === "INVOICE_PRICE_UPDATE") return "INVOICED_PRICES";
  if (p.reissue === true) return "REISSUED";
  return "ISSUED";
}

/** Suffix appended to the archived file names, or undefined for the first issue. */
export function purchaseOrderPdfSuffix(
  kind: PurchaseOrderPdfKind,
): string | undefined {
  return SUFFIX[kind];
}

/** Name shown in the Documents list, e.g. "purchase-order-1389-reissued.pdf". */
export function purchaseOrderPdfFileName(
  nro: number,
  kind: PurchaseOrderPdfKind,
): string {
  const suffix = SUFFIX[kind];
  return `purchase-order-${nro}${suffix ? `-${suffix}` : ""}.pdf`;
}
