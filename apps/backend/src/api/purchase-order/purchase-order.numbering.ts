import {
  TipoPurchaseOrder,
  type Prisma,
} from "../../generated/prisma/client.js";

/**
 * Purchase order numbering:
 * - MAIN orders keep their own consecutive: the highest MAIN number + 1.
 * - SECONDARY orders are numbered after their MAIN: 1389 → 13891, 13892, …,
 *   138910, 138911. They never take a slot of the MAIN consecutive.
 */

/**
 * Next number for a secondary order of `parentNro`, given the numbers of the
 * parent's existing secondaries. Works on the suffix rather than the numeric
 * maximum, because 138910 (the 10th) must follow 13899 (the 9th).
 */
export function nextSecondaryNumber(
  parentNro: number,
  childNros: number[],
): number {
  const prefix = String(parentNro);
  let maxSuffix = 0;
  for (const nro of childNros) {
    const text = String(nro);
    if (!text.startsWith(prefix) || text.length === prefix.length) continue;
    const suffix = Number(text.slice(prefix.length));
    if (Number.isInteger(suffix) && suffix > maxSuffix) maxSuffix = suffix;
  }
  return Number(`${prefix}${maxSuffix + 1}`);
}

export const getNextMainNumber = async (
  tx: Prisma.TransactionClient,
  organizationId: string,
) => {
  const ultimo = await tx.purchaseOrderG.findFirst({
    where: { POGOrganizationId: organizationId, POGTipo: TipoPurchaseOrder.MAIN },
    orderBy: { POGNro: "desc" },
    select: { POGNro: true },
  });
  return (ultimo?.POGNro ?? 0) + 1;
};

/**
 * Voided secondaries count too, so a number already sent to a supplier is
 * never handed out again. Lock the parent first to serialize concurrent
 * secondaries of the same MAIN.
 */
export const getNextSecondaryNumber = async (
  tx: Prisma.TransactionClient,
  parent: { POGId: number; POGNro: number },
) => {
  const children = await tx.purchaseOrderG.findMany({
    where: { POGParentPurchaseOrderId: parent.POGId },
    select: { POGNro: true },
  });
  return nextSecondaryNumber(
    parent.POGNro,
    children.map((c) => c.POGNro),
  );
};
