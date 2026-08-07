import { prisma } from "../../../core/db.js";
import { MovCXCType } from "../../../generated/prisma/client.js";
import { roundTo } from "../dio.js";
import type {
  QuickInfoDebtor,
  QuickInfoOverdueInvoice,
  QuickInfoReceivablesResponse,
} from "./quick-info.types.js";
import {
  dueWithinCutoff,
  loadOpenReceivables,
  resolvePeriodRange,
  toIsoDate,
  toNumber,
} from "./quick-info.shared.js";

export interface QuickInfoReceivablesParams {
  organizationId: string;
  mes: number;
  ano: number;
  debtorLimit: number;
  overdueLimit: number;
  dueWithinDays: number;
}

export const getQuickInfoReceivables = async (
  params: QuickInfoReceivablesParams,
): Promise<QuickInfoReceivablesResponse> => {
  const { organizationId, mes, ano, debtorLimit, overdueLimit, dueWithinDays } =
    params;
  const now = new Date();
  const period = resolvePeriodRange(mes, ano);
  const dueCutoff = dueWithinCutoff(now, dueWithinDays);

  const [openReceivables, collectedThisMonthAgg, collectedPreviousMonthAgg] =
    await Promise.all([
      loadOpenReceivables(organizationId, now),
      prisma.movCXC.aggregate({
        _sum: { MCValor: true },
        where: {
          MCOrganizationId: organizationId,
          MCMovementType: MovCXCType.PAYMENT,
          MCFecha: { gte: period.start, lt: period.end },
        },
      }),
      prisma.movCXC.aggregate({
        _sum: { MCValor: true },
        where: {
          MCOrganizationId: organizationId,
          MCMovementType: MovCXCType.PAYMENT,
          MCFecha: { gte: period.previousStart, lt: period.previousEnd },
        },
      }),
    ]);

  const total = openReceivables.reduce((sum, r) => sum + r.balance, 0);
  const overdue = openReceivables.filter((r) => r.isOverdue);
  const dueWithin = openReceivables.filter(
    (r) => !r.isOverdue && r.dueDate <= dueCutoff,
  );

  // ── Debtor ranking ──────────────────────────────────────────────────
  const balancesByClient = new Map<
    number,
    { balance: number; overdueBalance: number }
  >();
  for (const receivable of openReceivables) {
    const entry = balancesByClient.get(receivable.clientId) ?? {
      balance: 0,
      overdueBalance: 0,
    };
    entry.balance += receivable.balance;
    if (receivable.isOverdue) entry.overdueBalance += receivable.balance;
    balancesByClient.set(receivable.clientId, entry);
  }

  const rankedClientIds = [...balancesByClient.entries()]
    .sort((a, b) => b[1].balance - a[1].balance)
    .slice(0, debtorLimit);

  // ── Overdue invoice list ────────────────────────────────────────────
  const topOverdue = [...overdue]
    .sort((a, b) => b.daysOverdue - a.daysOverdue || b.balance - a.balance)
    .slice(0, overdueLimit);

  // One name lookup covers both the ranking and the overdue list.
  const clientIds = [
    ...new Set([
      ...rankedClientIds.map(([clientId]) => clientId),
      ...topOverdue.map((invoice) => invoice.clientId),
    ]),
  ];
  const clients =
    clientIds.length > 0
      ? await prisma.cltemae.findMany({
          where: { CId: { in: clientIds } },
          select: { CId: true, CNombreCliente: true, CRazonSocial: true },
        })
      : [];
  const clientNames = new Map(
    clients.map((client) => [
      client.CId,
      client.CNombreCliente || client.CRazonSocial,
    ]),
  );

  const debtors: QuickInfoDebtor[] = rankedClientIds.map(([clientId, entry]) => ({
    clientId,
    name: clientNames.get(clientId) ?? `Client ${clientId}`,
    balance: roundTo(entry.balance, 2),
    overdueBalance: roundTo(entry.overdueBalance, 2),
  }));

  const overdueInvoices: QuickInfoOverdueInvoice[] = topOverdue.map((invoice) => ({
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    clientName: clientNames.get(invoice.clientId) ?? `Client ${invoice.clientId}`,
    // Open receivables always carry a due date, so this is never null here.
    dueDate: toIsoDate(invoice.dueDate)!,
    daysOverdue: invoice.daysOverdue,
    balance: roundTo(invoice.balance, 2),
    total: roundTo(invoice.total, 2),
    status: invoice.balance < invoice.total ? "partial" : "overdue",
  }));

  return {
    kpis: {
      total: roundTo(total, 2),
      openInvoiceCount: openReceivables.length,
      overdueAmount: roundTo(
        overdue.reduce((sum, r) => sum + r.balance, 0),
        2,
      ),
      overdueInvoiceCount: overdue.length,
      dueWithinAmount: roundTo(
        dueWithin.reduce((sum, r) => sum + r.balance, 0),
        2,
      ),
      dueWithinCount: dueWithin.length,
      dueWithinDays,
      collectedThisMonth: roundTo(
        toNumber(collectedThisMonthAgg._sum.MCValor),
        2,
      ),
      collectedPreviousMonth: roundTo(
        toNumber(collectedPreviousMonthAgg._sum.MCValor),
        2,
      ),
    },
    debtors,
    overdueInvoices,
  };
};
