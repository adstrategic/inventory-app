import { prisma } from "../../../core/db.js";
import {
  EstadoFactura,
  EstadoPackageList,
  EstadoPurchaseOrder,
  MovCXCType,
  OutboxStatus,
} from "../../../generated/prisma/client.js";
import { calendarDaysBetweenInTimezone } from "../../../utils/business-dates.js";
import { roundTo } from "../dio.js";
import type {
  QuickInfoAttentionItem,
  QuickInfoClientStatus,
  QuickInfoOverviewResponse,
  QuickInfoTopClient,
} from "./quick-info.types.js";
import {
  averageOrNull,
  dueWithinCutoff,
  loadOpenPayables,
  loadOpenReceivables,
  resolvePeriodRange,
  toIsoDate,
  toNumber,
} from "./quick-info.shared.js";

export interface QuickInfoOverviewParams {
  organizationId: string;
  mes: number;
  ano: number;
  attentionLimit: number;
  topClientLimit: number;
  dueWithinDays: number;
}

/** Ranking used to fill the attention list when there are more items than slots. */
const SEVERITY_RANK = { critical: 0, warning: 1, info: 2 } as const;

export const getQuickInfoOverview = async (
  params: QuickInfoOverviewParams,
): Promise<QuickInfoOverviewResponse> => {
  const {
    organizationId,
    mes,
    ano,
    attentionLimit,
    topClientLimit,
    dueWithinDays,
  } = params;
  const now = new Date();
  const period = resolvePeriodRange(mes, ano);
  const dueCutoff = dueWithinCutoff(now, dueWithinDays);

  const [
    openReceivables,
    openPayables,
    salesThisMonthAgg,
    salesPreviousMonthAgg,
    collectedAgg,
    periodInvoices,
    pendingCostLots,
    draftPurchaseOrders,
    failedJobs,
    packageListsThisMonth,
    packageListDates,
  ] = await Promise.all([
    loadOpenReceivables(organizationId, now),
    loadOpenPayables(organizationId, now),
    prisma.facturag.aggregate({
      _sum: { FGValorTotalAjustado: true },
      where: {
        FGOrganizationId: organizationId,
        FGEstado: { not: EstadoFactura.VOIDED },
        FGFechaCreado: { gte: period.start, lt: period.end },
      },
    }),
    prisma.facturag.aggregate({
      _sum: { FGValorTotalAjustado: true },
      where: {
        FGOrganizationId: organizationId,
        FGEstado: { not: EstadoFactura.VOIDED },
        FGFechaCreado: { gte: period.previousStart, lt: period.previousEnd },
      },
    }),
    prisma.movCXC.aggregate({
      _sum: { MCValor: true },
      where: {
        MCOrganizationId: organizationId,
        MCMovementType: MovCXCType.PAYMENT,
        MCFecha: { gte: period.start, lt: period.end },
      },
    }),
    // Invoices issued in the period drive DSO, agreed terms and the top-client
    // ranking — one read serves all three.
    prisma.facturag.findMany({
      where: {
        FGOrganizationId: organizationId,
        FGEstado: { not: EstadoFactura.VOIDED },
        FGFechaCreado: { gte: period.start, lt: period.end },
      },
      select: {
        FGClienteId: true,
        FGValorTotalAjustado: true,
        FGFechaCreado: true,
        FGFechaVencimiento: true,
        FGFechaPago: true,
        cltemae: { select: { CNombreCliente: true, CRazonSocial: true } },
      },
    }),
    prisma.packageListG.findMany({
      where: {
        PLGOrganizationId: organizationId,
        PLGEstado: EstadoPackageList.PENDING_INVOICE,
      },
      orderBy: { PLGFechaRecepcion: "desc" },
      take: attentionLimit,
      select: {
        PLGId: true,
        PLGOrgSecuencia: true,
        PLGFechaRecepcion: true,
        purchaseOrderG: { select: { mproved: { select: { MPDescripcion: true } } } },
      },
    }),
    prisma.purchaseOrderG.count({
      where: {
        POGOrganizationId: organizationId,
        POGEstado: EstadoPurchaseOrder.DRAFT,
      },
    }),
    prisma.outboxEvent.count({
      where: { organizationId, status: OutboxStatus.FAILED },
    }),
    prisma.packageListG.count({
      where: {
        PLGOrganizationId: organizationId,
        PLGFechaRecepcion: { gte: period.start, lt: period.end },
      },
    }),
    prisma.packageListG.aggregate({
      _min: { PLGFechaRecepcion: true },
      _max: { PLGFechaRecepcion: true },
      where: {
        PLGOrganizationId: organizationId,
        PLGFechaRecepcion: { gte: period.start, lt: period.end },
      },
    }),
  ]);

  // ── Financial totals ────────────────────────────────────────────────
  const receivablesTotal = openReceivables.reduce((sum, r) => sum + r.balance, 0);
  const receivablesOverdueAmount = openReceivables
    .filter((r) => r.isOverdue)
    .reduce((sum, r) => sum + r.balance, 0);
  const payablesTotal = openPayables.reduce((sum, p) => sum + p.balance, 0);
  const activeSupplierCount = new Set(openPayables.map((p) => p.supplierId)).size;

  const salesThisMonth = toNumber(salesThisMonthAgg._sum.FGValorTotalAjustado);
  const salesPreviousMonth = toNumber(salesPreviousMonthAgg._sum.FGValorTotalAjustado);
  const salesDeltaPct =
    salesPreviousMonth > 0
      ? roundTo(((salesThisMonth - salesPreviousMonth) / salesPreviousMonth) * 100, 1)
      : null;

  // ── DSO and agreed terms, over invoices issued in the period ────────
  const paymentDays = periodInvoices
    .filter((invoice) => invoice.FGFechaPago !== null)
    .map((invoice) =>
      calendarDaysBetweenInTimezone(invoice.FGFechaCreado, invoice.FGFechaPago!),
    );
  const termDays = periodInvoices.map((invoice) =>
    calendarDaysBetweenInTimezone(invoice.FGFechaCreado, invoice.FGFechaVencimiento),
  );

  // ── Top clients of the period ───────────────────────────────────────
  const overdueClientIds = new Set(
    openReceivables.filter((r) => r.isOverdue).map((r) => r.clientId),
  );
  const avgTermDays = averageOrNull(termDays) ?? 0;

  const clientTotals = new Map<
    number,
    { name: string; amount: number; invoiceCount: number; paymentDays: number[] }
  >();
  for (const invoice of periodInvoices) {
    const entry = clientTotals.get(invoice.FGClienteId) ?? {
      name: invoice.cltemae.CNombreCliente || invoice.cltemae.CRazonSocial,
      amount: 0,
      invoiceCount: 0,
      paymentDays: [],
    };
    entry.amount += toNumber(invoice.FGValorTotalAjustado);
    entry.invoiceCount += 1;
    if (invoice.FGFechaPago) {
      entry.paymentDays.push(
        calendarDaysBetweenInTimezone(invoice.FGFechaCreado, invoice.FGFechaPago),
      );
    }
    clientTotals.set(invoice.FGClienteId, entry);
  }

  const topClients: QuickInfoTopClient[] = [...clientTotals.entries()]
    .sort((a, b) => b[1].amount - a[1].amount)
    .slice(0, topClientLimit)
    .map(([clientId, entry]) => {
      const avgPaymentDays = averageOrNull(entry.paymentDays);
      let status: QuickInfoClientStatus = "onTime";
      if (overdueClientIds.has(clientId)) {
        status = "overdue";
      } else if (avgPaymentDays !== null && avgPaymentDays > avgTermDays) {
        status = "slow";
      }
      return {
        clientId,
        name: entry.name,
        amount: roundTo(entry.amount, 2),
        invoiceCount: entry.invoiceCount,
        avgPaymentDays,
        status,
      };
    });

  // ── Attention list ──────────────────────────────────────────────────
  const attention: QuickInfoAttentionItem[] = [];

  const overdueClientNames = new Map<number, string>();
  for (const [clientId, entry] of clientTotals) {
    overdueClientNames.set(clientId, entry.name);
  }

  const topOverdue = [...openReceivables]
    .filter((r) => r.isOverdue)
    .sort((a, b) => b.balance - a.balance)
    .slice(0, attentionLimit);

  // Names for overdue invoices whose client did not bill in the current period.
  const missingNameIds = topOverdue
    .map((r) => r.clientId)
    .filter((id) => !overdueClientNames.has(id));
  if (missingNameIds.length > 0) {
    const clients = await prisma.cltemae.findMany({
      where: { CId: { in: [...new Set(missingNameIds)] } },
      select: { CId: true, CNombreCliente: true, CRazonSocial: true },
    });
    for (const client of clients) {
      overdueClientNames.set(
        client.CId,
        client.CNombreCliente || client.CRazonSocial,
      );
    }
  }

  for (const invoice of topOverdue) {
    attention.push({
      id: `invoice-${invoice.id}`,
      severity: "critical",
      title: `${overdueClientNames.get(invoice.clientId) ?? "Client"} — invoice #${invoice.invoiceNumber}`,
      detail: `${invoice.daysOverdue} days overdue`,
      badge: "collect",
      href: `/accounts-receivable?invoice=${invoice.invoiceNumber}`,
    });
  }

  for (const payable of openPayables.filter(
    (p) => p.isOverdue || (p.dueDate !== null && p.dueDate <= dueCutoff),
  )) {
    attention.push({
      id: `payable-${payable.id}`,
      severity: payable.isOverdue ? "critical" : "warning",
      title: `Payable invoice #${payable.invoiceNumber}`,
      detail: payable.isOverdue
        ? "Past due — pay now"
        : `Due within ${dueWithinDays} days`,
      badge: payable.isOverdue ? "overdue" : "due soon",
      href: `/accounts-payable/register?invoice=${payable.invoiceNumber}`,
    });
  }

  for (const lot of pendingCostLots) {
    attention.push({
      id: `package-list-${lot.PLGId}`,
      severity: "warning",
      title: `${lot.purchaseOrderG.mproved.MPDescripcion} — lot ${lot.PLGOrgSecuencia}`,
      detail: `Received ${toIsoDate(lot.PLGFechaRecepcion)} • cost not registered`,
      badge: "no cost",
      href: `/accounts-payable/register?packageList=${lot.PLGOrgSecuencia}`,
    });
  }

  if (draftPurchaseOrders > 0) {
    attention.push({
      id: "draft-purchase-orders",
      severity: "info",
      title: `${draftPurchaseOrders} purchase order${draftPurchaseOrders === 1 ? "" : "s"} in draft`,
      detail: "Not issued to the supplier yet",
      badge: "draft",
      href: "/purchase-orders",
    });
  }

  if (failedJobs > 0) {
    attention.push({
      id: "failed-jobs",
      severity: "critical",
      title: `${failedJobs} background job${failedJobs === 1 ? "" : "s"} failed`,
      detail: "Emails or documents may not have been delivered",
      badge: "system",
      href: "/quick-info",
    });
  }

  attention.sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]);

  return {
    kpis: {
      salesThisMonth: roundTo(salesThisMonth, 2),
      salesPreviousMonth: roundTo(salesPreviousMonth, 2),
      salesDeltaPct,
      receivablesTotal: roundTo(receivablesTotal, 2),
      receivablesOverdueAmount: roundTo(receivablesOverdueAmount, 2),
      payablesTotal: roundTo(payablesTotal, 2),
      activeSupplierCount,
      netPosition: roundTo(receivablesTotal - payablesTotal, 2),
    },
    attention: attention.slice(0, attentionLimit),
    financialSummary: {
      receivablesTotal: roundTo(receivablesTotal, 2),
      payablesTotal: roundTo(payablesTotal, 2),
      collectedThisMonth: roundTo(toNumber(collectedAgg._sum.MCValor), 2),
      salesThisMonth: roundTo(salesThisMonth, 2),
      dso: averageOrNull(paymentDays) ?? 0,
      avgTermDays,
      packageListsThisMonth,
      packageListRangeStart: toIsoDate(packageListDates._min.PLGFechaRecepcion),
      packageListRangeEnd: toIsoDate(packageListDates._max.PLGFechaRecepcion),
    },
    topClients,
  };
};
