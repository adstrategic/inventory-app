/** Negotiation term for a purchase order agreed without a price yet. */
export const OPEN_PRICE_TERM = "Open Price";

/**
 * True when the order's negotiation terms say "Open Price" (any case or
 * spacing). Such an order may be issued and received with lines that carry no
 * price: they print as "-" and enter stock at a temporary zero cost until the
 * supplier invoice sets the real one. Mirrors purchaseOrderUtils.isOpenPrice
 * on the frontend.
 */
export function isOpenPriceTerm(terms: string | null | undefined): boolean {
  return (terms ?? "").trim().toLowerCase() === OPEN_PRICE_TERM.toLowerCase();
}
