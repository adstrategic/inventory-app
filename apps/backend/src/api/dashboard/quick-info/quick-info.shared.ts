import type { Prisma } from "../../../generated/prisma/client.js";
import {
  EstadoFactura,
  EstadoPayableInvoice,
} from "../../../generated/prisma/client.js";
import { prisma } from "../../../core/db.js";
import { expandAno } from "../../periodo/periodo.service.js";
import {
  BUSINESS_TZ,
  calendarDaysBetweenInTimezone,
  isInvoicePastDue,
  toDateStringInTimezone,
} from "../../../utils/business-dates.js";

/** Calendar window of the active accounting period, plus the month before it. */
export interface PeriodRange {
  start: Date;
  /** Exclusive upper bound — first instant of the following month. */
  end: Date;
  previousStart: Date;
  previousEnd: Date;
}

/**
 * Turns the active period (`mes` 1–12, `ano` 2-digit) into calendar windows.
 * `end` is exclusive so range filters read `{ gte: start, lt: end }`.
 */
export const resolvePeriodRange = (mes: number, ano: number): PeriodRange => {
  const year = expandAno(ano);
  const start = new Date(Date.UTC(year, mes - 1, 1));
  const end = new Date(Date.UTC(year, mes, 1));
  const previousStart = new Date(Date.UTC(year, mes - 2, 1));
  return { start, end, previousStart, previousEnd: start };
};

export const toNumber = (value: Prisma.Decimal | number | null | undefined): number => {
  if (value === null || value === undefined) return 0;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
};

/** Calendar date (YYYY-MM-DD) in the business timezone, or null. */
export const toIsoDate = (date: Date | null | undefined): string | null =>
  date ? toDateStringInTimezone(date, BUSINESS_TZ) : null;

/** Percentage of `part` over `total`, 0 when the total is zero. */
export const percentageOf = (part: number, total: number): number =>
  total > 0 ? Math.round((part / total) * 1000) / 10 : 0;

/** "Nicolas Garcia" → "NG"; single-word names fall back to two letters. */
export const initialsFrom = (name: string): string => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "??";
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return `${words[0]![0]}${words[1]![0]}`.toUpperCase();
};

/** Mean of the values, or null when there is nothing to average. */
export const averageOrNull = (values: number[]): number | null => {
  if (values.length === 0) return null;
  const sum = values.reduce((acc, v) => acc + v, 0);
  return Math.round((sum / values.length) * 10) / 10;
};

export interface OpenReceivable {
  id: number;
  clientId: number;
  invoiceNumber: number;
  balance: number;
  total: number;
  dueDate: Date;
  isOverdue: boolean;
  daysOverdue: number;
}

/**
 * Every receivable with an outstanding balance, with overdue state already
 * resolved against `now`. Both the Overview and Receivables tabs build their
 * totals from this list so the two tabs can never disagree.
 */
export const loadOpenReceivables = async (
  organizationId: string,
  now: Date,
): Promise<OpenReceivable[]> => {
  const invoices = await prisma.facturag.findMany({
    where: {
      FGOrganizationId: organizationId,
      FGEstado: { not: EstadoFactura.VOIDED },
      FGSaldo: { gt: 0 },
    },
    select: {
      FGId: true,
      FGClienteId: true,
      FGNro: true,
      FGSaldo: true,
      FGValorTotalAjustado: true,
      FGFechaVencimiento: true,
    },
  });

  return invoices.map((invoice) => {
    const overdue = isInvoicePastDue(invoice.FGFechaVencimiento, now);
    return {
      id: invoice.FGId,
      clientId: invoice.FGClienteId,
      invoiceNumber: invoice.FGNro,
      balance: toNumber(invoice.FGSaldo),
      total: toNumber(invoice.FGValorTotalAjustado),
      dueDate: invoice.FGFechaVencimiento,
      isOverdue: overdue,
      daysOverdue: overdue
        ? calendarDaysBetweenInTimezone(invoice.FGFechaVencimiento, now)
        : 0,
    };
  });
};

export interface OpenPayable {
  id: number;
  supplierId: number;
  invoiceNumber: number;
  balance: number;
  dueDate: Date | null;
  createdDate: Date;
  isOverdue: boolean;
}

/** Payables with an outstanding balance. There is no OVERDUE state on the
 *  payable side — it is derived from the due date, same as receivables. */
export const loadOpenPayables = async (
  organizationId: string,
  now: Date,
): Promise<OpenPayable[]> => {
  const payables = await prisma.payableInvoiceG.findMany({
    where: {
      PIGOrganizationId: organizationId,
      PIGEstado: EstadoPayableInvoice.ACTIVE,
      PIGSaldo: { gt: 0 },
    },
    select: {
      PIGId: true,
      PIGProveedorId: true,
      PIGNro: true,
      PIGSaldo: true,
      PIGFechaVencimiento: true,
      PIGFechaCreado: true,
    },
  });

  return payables.map((payable) => ({
    id: payable.PIGId,
    supplierId: payable.PIGProveedorId,
    invoiceNumber: payable.PIGNro,
    balance: toNumber(payable.PIGSaldo),
    dueDate: payable.PIGFechaVencimiento,
    createdDate: payable.PIGFechaCreado,
    isOverdue: payable.PIGFechaVencimiento
      ? isInvoicePastDue(payable.PIGFechaVencimiento, now)
      : false,
  }));
};

/** Upper bound of the "due soon" window: `days` calendar days from now. */
export const dueWithinCutoff = (now: Date, days: number): Date => {
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() + days);
  return cutoff;
};
