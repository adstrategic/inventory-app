import type { Prisma } from "../../generated/prisma/client.js";

/**
 * Row locks that serialize voiding a purchase order against anything that would
 * attach something to it (receptions, invoices, secondary orders, item edits).
 * Take the lock BEFORE reading the order, so the read sees the committed status.
 */
export const lockPurchaseOrder = async (
  tx: Prisma.TransactionClient,
  organizationId: string,
  secuencia: number,
) => {
  await tx.$queryRaw`SELECT "POGId" FROM "business"."purchase_order_g"
    WHERE "POGOrganizationId" = ${organizationId} AND "POGOrgSecuencia" = ${secuencia}
    FOR UPDATE`;
};

export const lockPurchaseOrderById = async (
  tx: Prisma.TransactionClient,
  purchaseOrderId: number,
) => {
  await tx.$queryRaw`SELECT "POGId" FROM "business"."purchase_order_g"
    WHERE "POGId" = ${purchaseOrderId}
    FOR UPDATE`;
};

export interface VoidDependencies {
  packageListCount: number;
  /** Numbers of the payable invoices that are not voided. */
  payableInvoiceNumbers: number[];
  /** Numbers of the secondary purchase orders that are not voided. */
  secondaryOrderNumbers: number[];
}

const numbers = (values: number[]) => values.map((n) => `#${n}`).join(", ");

/** Why an issued purchase order cannot be voided, or null when it can. */
export function getVoidBlockerMessage({
  packageListCount,
  payableInvoiceNumbers,
  secondaryOrderNumbers,
}: VoidDependencies): null | string {
  const blockers: string[] = [];

  if (packageListCount > 0) {
    blockers.push(`it has ${packageListCount} registered package list(s)`);
  }
  if (payableInvoiceNumbers.length > 0) {
    blockers.push(
      `it has active payable invoice(s) ${numbers(payableInvoiceNumbers)}`,
    );
  }
  if (secondaryOrderNumbers.length > 0) {
    blockers.push(
      `secondary purchase order(s) ${numbers(secondaryOrderNumbers)} are still active (void or delete them first)`,
    );
  }

  return blockers.length > 0
    ? `This purchase order cannot be voided: ${blockers.join("; ")}.`
    : null;
}
