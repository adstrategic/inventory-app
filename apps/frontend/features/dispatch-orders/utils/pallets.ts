const UNITS_PER_PALLET = 70;

/** The pallets typed on the item or, when left empty, quantity / 70 (as on the PDF). */
export function getItemPallets(item: {
  DOUCantidad: number | string;
  DOUPallets?: number | string | null;
}): number {
  return item.DOUPallets != null
    ? Number(item.DOUPallets)
    : Number(item.DOUCantidad) / UNITS_PER_PALLET;
}
