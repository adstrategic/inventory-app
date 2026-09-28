import { Prisma } from "../../generated/prisma/client.js";
import type { EstadoPayableInvoice } from "../../generated/prisma/enums.js";

/** Money rounding used across every payable-invoice amount. */
export const round2 = (n: number) => Math.round(n * 100) / 100;

export type PayableInvoiceSortBy =
  | "PIGFechaCreado"
  | "PIGNro"
  | "PIGNroFactura"
  | "supplier"
  | "PIGValorTotalAjustado"
  | "PIGSaldo"
  | "PIGFechaVencimiento"
  | "PIGEstado";

interface BuildWhereOptions {
  organizationId: string;
  estado?: EstadoPayableInvoice;
  proveedorId?: number;
  dateFrom?: Date;
  dateTo?: Date;
  search?: string;
}

/**
 * Filter clause for the payable-invoice listing. Search matches the supplier's
 * own invoice number, the supplier name, and — when the term is numeric — the
 * internal invoice number.
 */
export const buildPayableInvoiceWhere = ({
  organizationId,
  estado,
  proveedorId,
  dateFrom,
  dateTo,
  search,
}: BuildWhereOptions): Prisma.PayableInvoiceGWhereInput => {
  const where: Prisma.PayableInvoiceGWhereInput = {
    PIGOrganizationId: organizationId,
  };

  if (estado) where.PIGEstado = estado;
  if (proveedorId) where.PIGProveedorId = proveedorId;

  if (dateFrom || dateTo) {
    where.PIGFechaCreado = {};
    if (dateFrom) where.PIGFechaCreado.gte = dateFrom;
    if (dateTo) {
      // The filter sends a calendar day (midnight), so the range is closed on
      // the next day's midnight — otherwise invoices dated later that same day
      // would fall outside the selected range.
      const nextDay = new Date(dateTo);
      nextDay.setDate(nextDay.getDate() + 1);
      where.PIGFechaCreado.lt = nextDay;
    }
  }

  if (search) {
    const searchNumber = parseInt(search);
    const isNumber = !isNaN(searchNumber);
    where.OR = [
      { PIGNroFactura: { contains: search, mode: "insensitive" } },
      { mproved: { MPDescripcion: { contains: search, mode: "insensitive" } } },
      ...(isNumber ? [{ PIGNro: searchNumber }] : []),
    ];
  }

  return where;
};

/**
 * Sort clause for the payable-invoice listing. Always ends with a stable
 * tiebreaker so pagination cannot repeat or skip rows on ties.
 */
export const buildPayableInvoiceOrderBy = (
  sortBy: PayableInvoiceSortBy = "PIGFechaCreado",
  sortOrder: Prisma.SortOrder = "desc",
): Prisma.PayableInvoiceGOrderByWithRelationInput[] => {
  const tiebreaker: Prisma.PayableInvoiceGOrderByWithRelationInput = {
    PIGId: "desc",
  };

  switch (sortBy) {
    case "supplier":
      return [{ mproved: { MPDescripcion: sortOrder } }, tiebreaker];
    case "PIGFechaCreado":
    case "PIGNro":
    case "PIGNroFactura":
    case "PIGValorTotalAjustado":
    case "PIGSaldo":
    case "PIGFechaVencimiento":
    case "PIGEstado":
      return [{ [sortBy]: sortOrder }, tiebreaker];
    default:
      return [{ PIGFechaCreado: "desc" }, tiebreaker];
  }
};

/**
 * Header totals for an invoice. Payable invoices carry no tax of their own —
 * net, gross and the opening balance are all the sum of the line nets.
 */
export const calcularTotalPayableInvoice = (netos: number[]) =>
  round2(netos.reduce((sum, neto) => sum + neto, 0));

/**
 * New balance after a CXP movement. Payments and credit notes reduce it,
 * debit notes increase it.
 */
export const calcularNuevoSaldo = (
  saldoActual: Prisma.Decimal | number | string,
  valor: Prisma.Decimal | number | string,
  direccion: "reduce" | "increase",
) => {
  const saldo = Number(saldoActual);
  const monto = Number(valor);
  return round2(direccion === "reduce" ? saldo - monto : saldo + monto);
};
