import type { FacturaPdfAdjustment } from "../../../pdf/pdf-contracts.js";
import {
  adjustmentSign,
  type AdjustmentMovement,
} from "../compute-adjusted-total.js";

export interface AdjustmentMovementSource extends AdjustmentMovement {
  MCNroDocumento: string;
  MCDescripcion: string;
}

/**
 * The credit and debit notes printed under the invoice lines, in the order they
 * were registered. Payments are left out: they settle the balance, they do not
 * change what the invoice is worth.
 */
export function buildInvoiceAdjustments(
  movements: readonly AdjustmentMovementSource[],
): FacturaPdfAdjustment[] {
  const adjustments: FacturaPdfAdjustment[] = [];

  for (const movement of movements) {
    const sign = adjustmentSign(movement.MCMovementType);
    if (sign === 0) continue;

    adjustments.push({
      type: sign < 0 ? "CREDIT_NOTE" : "DEBIT_NOTE",
      documentNumber: movement.MCNroDocumento,
      description: movement.MCDescripcion,
      amount: sign * Number(movement.MCValor),
    });
  }

  return adjustments;
}
