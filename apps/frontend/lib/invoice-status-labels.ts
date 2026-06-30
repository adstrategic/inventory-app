import { EstadoFactura } from "@/features/facturas/types/server-types";

export function getInvoiceStatusLabel(estado: EstadoFactura | string): string {
  switch (estado) {
    case EstadoFactura.ACTIVE:
      return "Active";
    case EstadoFactura.PAID:
      return "Paid";
    case EstadoFactura.OVERDUE:
      return "Overdue";
    case EstadoFactura.VOIDED:
      return "Voided";
    default:
      return estado;
  }
}
