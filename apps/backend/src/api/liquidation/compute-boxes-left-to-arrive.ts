const round2 = (n: number) => Math.round(n * 100) / 100;

const toNumber = (value: unknown): number => {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
};

/**
 * Boxes still expected on the purchase order. Matches the PO detail receipt
 * rollup (ordered − arrived via PLUPurchaseOrderUId), then clamps at zero so
 * over-receiving never reports a negative "left to arrive".
 */
export const computeBoxesLeftToArrive = (
  lines: Array<{ POUId: number; POUCantidad: unknown }>,
  packageLists: Array<{
    packageListU?: Array<{
      PLUPurchaseOrderUId: number | null;
      PLUCantidad: unknown;
    }> | null;
  }>,
): number => {
  const lineIds = new Set(lines.map((line) => line.POUId));

  let ordered = 0;
  for (const line of lines) ordered += toNumber(line.POUCantidad);

  let arrived = 0;
  for (const pl of packageLists) {
    for (const item of pl.packageListU ?? []) {
      if (
        item.PLUPurchaseOrderUId == null ||
        !lineIds.has(item.PLUPurchaseOrderUId)
      ) {
        continue;
      }
      arrived += toNumber(item.PLUCantidad);
    }
  }

  return Math.max(0, round2(ordered - arrived));
};
