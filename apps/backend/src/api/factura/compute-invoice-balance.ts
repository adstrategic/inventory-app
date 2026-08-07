import type { MovCXCType } from "../../generated/prisma/client.js";

export interface InvoiceBalanceMovement {
  MCMovementType: MovCXCType;
  /** Prisma Decimal, or anything Number() understands. */
  MCValor: { toString(): string } | number | string;
}

/**
 * Balance pendiente de una factura.
 *
 * Balance = valorTotalNeto - sum(pagos) + sum(notasDebito)
 *
 * Las notas crédito se excluyen a propósito: tanto el flujo simple como el de
 * devolución ya descuentan FGSaldo al crearse, así que contarlas aquí las
 * restaría dos veces.
 */
export const computeInvoiceBalance = (
  netTotal: number,
  movements: InvoiceBalanceMovement[],
): number => {
  let balance = netTotal;

  for (const movement of movements) {
    const value = Number(movement.MCValor);
    if (movement.MCMovementType === "PAYMENT") {
      balance -= value;
    } else if (movement.MCMovementType === "DEBIT_NOTE") {
      balance += value;
    }
  }

  return balance;
};
