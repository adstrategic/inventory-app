import { EstadoFactura } from "../../generated/prisma/enums.js";

/**
 * Campos que marcan una factura como pagada cuando un movimiento deja su
 * saldo en cero o menos; si queda saldo, no cambia nada.
 *
 * Lo comparten el pago y las dos notas crédito: cualquiera de ellos puede ser
 * el que cierre la factura (por ejemplo, el pago del saldo seguido de la nota
 * por las cajas descontadas). El saldo se compara en centavos para que un
 * residuo de punto flotante no deje abierta una factura ya saldada.
 */
export const paidStatusUpdate = (
  newBalance: number,
  paidAt: Date = new Date(),
): { FGEstado?: EstadoFactura; FGFechaPago?: Date } =>
  Math.round(newBalance * 100) <= 0
    ? { FGEstado: EstadoFactura.PAID, FGFechaPago: paidAt }
    : {};
