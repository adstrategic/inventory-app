import type { MovCXCType } from "../../generated/prisma/client.js";

export interface AdjustmentMovement {
  MCMovementType: MovCXCType;
  /** Prisma Decimal, or anything Number() understands. */
  MCValor: { toString(): string } | number | string;
}

/**
 * Efecto de un movimiento sobre el total de la factura: las notas crédito
 * (con y sin devolución) restan, las notas débito suman y los pagos no lo
 * tocan (solo mueven el saldo).
 */
export const adjustmentSign = (type: MovCXCType): -1 | 0 | 1 => {
  switch (type) {
    case "CREDIT_NOTE":
    case "CREDIT_NOTE_WITH_RETURN":
      return -1;
    case "DEBIT_NOTE":
      return 1;
    default:
      return 0;
  }
};

/**
 * Total ajustado de una factura.
 *
 * Total ajustado = valorTotalNeto - sum(notasCredito) + sum(notasDebito)
 *
 * Es el mismo cálculo con el que la migración llenó FGValorTotalAjustado.
 */
export const computeAdjustedTotal = (
  netTotal: number,
  movements: AdjustmentMovement[],
): number => {
  let total = netTotal;

  for (const movement of movements) {
    total += adjustmentSign(movement.MCMovementType) * Number(movement.MCValor);
  }

  return Math.round(total * 100) / 100;
};
