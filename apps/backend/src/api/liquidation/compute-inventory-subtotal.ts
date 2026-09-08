const round2 = (n: number) => Math.round(n * 100) / 100;

const toNumber = (value: unknown): number => {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
};

export interface InventoryInvoiceCost {
  PIGId: number;
  /** Prisma Decimal, or anything Number() understands. */
  PIGValorTotalNeto: unknown;
}

/**
 * A package-list line the supplier has not invoiced yet. `unitCost` is the cost
 * the goods entered inventory at (Movkar.MVCostoUltimo), which for a reception
 * is the purchase-order price.
 */
export interface UninvoicedReceptionCost {
  quantity: unknown;
  unitCost: unknown;
}

export interface InventorySubtotal {
  /**
   * The figure is not fully backed by supplier invoices: either none has been
   * registered, or some receptions are still awaiting theirs. Callers label it
   * so a printed liquidation is not read as final.
   */
  isEstimated: boolean;
  subtotal: number;
}

/**
 * What the lot cost.
 *
 * Invoicing and costing run on separate clocks: a reception is costed into the
 * kardex at the purchase-order price the moment it arrives, and the package
 * list then waits — often for weeks — for the supplier invoice. Reading the
 * cost from the invoices alone reports zero for that whole window while the
 * sales of the lot are already booked, which prints the entire sales value as
 * profit.
 *
 * So the two sources are added, over a partition that cannot overlap: a package
 * list is invoiced at most once (PLGPayableInvoiceId), so every reception is
 * either covered by one of `invoices` or listed in `uninvoicedReceptions`.
 *
 * The halves stay consistent as an invoice arrives. Invoiced in the reception's
 * period, the entry cost is rewritten to the invoiced price, so the reception
 * simply moves from one term to the other unchanged; invoiced later, the
 * reception keeps the PO price and the difference is recognised as a
 * CostVariance in the active period, since closed periods are never re-costed.
 */
export const computeInventorySubtotal = (
  invoices: InventoryInvoiceCost[],
  notesByInvoice: Map<number, { credito: number; debito: number }>,
  uninvoicedReceptions: UninvoicedReceptionCost[],
): InventorySubtotal => {
  let subtotal = 0;

  for (const invoice of invoices) {
    const notes = notesByInvoice.get(invoice.PIGId);
    subtotal +=
      toNumber(invoice.PIGValorTotalNeto) -
      (notes?.credito ?? 0) +
      (notes?.debito ?? 0);
  }

  for (const reception of uninvoicedReceptions) {
    subtotal += toNumber(reception.quantity) * toNumber(reception.unitCost);
  }

  return {
    isEstimated: invoices.length === 0 || uninvoicedReceptions.length > 0,
    subtotal: round2(subtotal),
  };
};
