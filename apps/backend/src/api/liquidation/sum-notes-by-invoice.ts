import type { MovCXPType } from "../../generated/prisma/client.js";

export interface PayableNoteMovement {
  MCPPayableInvoiceId: number;
  MCPMovementType: MovCXPType;
  /** Prisma Decimal, or anything Number() understands. */
  MCPValor: { toString(): string } | number | string;
}

/**
 * Notas crédito y débito registradas contra un conjunto de facturas por pagar,
 * sumadas por factura.
 *
 * Los pagos se excluyen a propósito: mueven el saldo, no el costo de la
 * mercancía, así que no deben aparecer en una liquidación.
 */
export const sumNotesByInvoice = (
  movements: PayableNoteMovement[],
): Map<number, { credito: number; debito: number }> => {
  const porFactura = new Map<number, { credito: number; debito: number }>();

  for (const movement of movements) {
    if (
      movement.MCPMovementType !== "CREDIT_NOTE" &&
      movement.MCPMovementType !== "DEBIT_NOTE"
    ) {
      continue;
    }

    const acumulado = porFactura.get(movement.MCPPayableInvoiceId) ?? {
      credito: 0,
      debito: 0,
    };

    if (movement.MCPMovementType === "CREDIT_NOTE") {
      acumulado.credito += Number(movement.MCPValor);
    } else {
      acumulado.debito += Number(movement.MCPValor);
    }

    porFactura.set(movement.MCPPayableInvoiceId, acumulado);
  }

  return porFactura;
};
