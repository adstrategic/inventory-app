import { prisma } from "../../../core/db.js";
import { EstadoFactura } from "../../../generated/prisma/client.js";
import { calendarDaysBetweenInTimezone } from "../../../utils/business-dates.js";
import { roundTo } from "../dio.js";
import type {
  QuickInfoProductShare,
  QuickInfoRegion,
  QuickInfoSalesResponse,
  QuickInfoTopBuyer,
  QuickInfoVendorPerformance,
} from "./quick-info.types.js";
import {
  averageOrNull,
  initialsFrom,
  percentageOf,
  resolvePeriodRange,
  toIsoDate,
  toNumber,
} from "./quick-info.shared.js";

export interface QuickInfoSalesParams {
  organizationId: string;
  mes: number;
  ano: number;
  buyerLimit: number;
  regionLimit: number;
  productLimit: number;
}

export const getQuickInfoSales = async (
  params: QuickInfoSalesParams,
): Promise<QuickInfoSalesResponse> => {
  const { organizationId, mes, ano, buyerLimit, regionLimit, productLimit } =
    params;
  const period = resolvePeriodRange(mes, ano);

  const periodWhere = {
    FGOrganizationId: organizationId,
    FGEstado: { not: EstadoFactura.VOIDED },
    FGFechaCreado: { gte: period.start, lt: period.end },
  };

  const [invoices, previousClientGroups, lineItems, highestPriceLine] =
    await Promise.all([
      // Header-level read: feeds buyers, regions, vendors and every KPI.
      prisma.facturag.findMany({
        where: periodWhere,
        select: {
          FGId: true,
          FGClienteId: true,
          FGVendedorId: true,
          FGValorTotalAjustado: true,
          FGSaldo: true,
          FGFechaCreado: true,
          FGFechaPago: true,
          cltemae: { select: { CNombreCliente: true, CRazonSocial: true } },
          vendedor: { select: { VNombre: true } },
          ciudad: {
            select: { nombre: true, estado: { select: { nombre: true } } },
          },
        },
      }),
      prisma.facturag.groupBy({
        by: ["FGClienteId"],
        where: {
          FGOrganizationId: organizationId,
          FGEstado: { not: EstadoFactura.VOIDED },
          FGFechaCreado: { gte: period.previousStart, lt: period.previousEnd },
        },
      }),
      // Line-level read: product mix.
      prisma.facturau.findMany({
        where: {
          FUOrganizationId: organizationId,
          facturag: periodWhere,
        },
        select: {
          FUInvcaruniId: true,
          FUVrNeto: true,
          invcaruni: { select: { CKDescripcion: true } },
        },
      }),
      prisma.facturau.findFirst({
        where: {
          FUOrganizationId: organizationId,
          facturag: periodWhere,
        },
        orderBy: { FUVrUnitario: "desc" },
        select: {
          FUVrUnitario: true,
          invcaruni: { select: { CKDescripcion: true } },
          facturag: {
            select: {
              FGFechaCreado: true,
              cltemae: { select: { CNombreCliente: true, CRazonSocial: true } },
            },
          },
        },
      }),
    ]);

  const clientNameOf = (client: {
    CNombreCliente: string;
    CRazonSocial: string;
  }) => client.CNombreCliente || client.CRazonSocial;

  const totalSales = invoices.reduce(
    (sum, invoice) => sum + toNumber(invoice.FGValorTotalAjustado),
    0,
  );

  // ── Top buyers ──────────────────────────────────────────────────────
  const byClient = new Map<
    number,
    { name: string; amount: number; invoiceCount: number }
  >();
  for (const invoice of invoices) {
    const entry = byClient.get(invoice.FGClienteId) ?? {
      name: clientNameOf(invoice.cltemae),
      amount: 0,
      invoiceCount: 0,
    };
    entry.amount += toNumber(invoice.FGValorTotalAjustado);
    entry.invoiceCount += 1;
    byClient.set(invoice.FGClienteId, entry);
  }

  const rankedClients = [...byClient.entries()].sort(
    (a, b) => b[1].amount - a[1].amount,
  );
  const leaderAmount = rankedClients[0]?.[1].amount ?? 0;
  const topBuyers: QuickInfoTopBuyer[] = rankedClients
    .slice(0, buyerLimit)
    .map(([clientId, entry]) => ({
      clientId,
      name: entry.name,
      amount: roundTo(entry.amount, 2),
      percentage: percentageOf(entry.amount, leaderAmount),
    }));

  // ── Sales by region (state of the invoice's delivery city) ──────────
  const byRegion = new Map<string, { amount: number; clients: Set<string> }>();
  for (const invoice of invoices) {
    const regionName = invoice.ciudad.estado.nombre || invoice.ciudad.nombre;
    const entry = byRegion.get(regionName) ?? { amount: 0, clients: new Set() };
    entry.amount += toNumber(invoice.FGValorTotalAjustado);
    entry.clients.add(clientNameOf(invoice.cltemae));
    byRegion.set(regionName, entry);
  }

  const salesByRegion: QuickInfoRegion[] = [...byRegion.entries()]
    .sort((a, b) => b[1].amount - a[1].amount)
    .slice(0, regionLimit)
    .map(([regionName, entry]) => ({
      regionName,
      clientNames: [...entry.clients],
      amount: roundTo(entry.amount, 2),
      percentage: percentageOf(entry.amount, totalSales),
    }));

  // ── Vendor performance ──────────────────────────────────────────────
  const byVendor = new Map<
    number,
    {
      name: string;
      billed: number;
      collected: number;
      paymentDays: number[];
      clients: Set<string>;
    }
  >();
  for (const invoice of invoices) {
    const entry = byVendor.get(invoice.FGVendedorId) ?? {
      name: invoice.vendedor.VNombre,
      billed: 0,
      collected: 0,
      paymentDays: [],
      clients: new Set<string>(),
    };
    const total = toNumber(invoice.FGValorTotalAjustado);
    entry.billed += total;
    // What has actually come in on this vendor's period invoices.
    entry.collected += total - toNumber(invoice.FGSaldo);
    entry.clients.add(clientNameOf(invoice.cltemae));
    if (invoice.FGFechaPago) {
      entry.paymentDays.push(
        calendarDaysBetweenInTimezone(invoice.FGFechaCreado, invoice.FGFechaPago),
      );
    }
    byVendor.set(invoice.FGVendedorId, entry);
  }

  const vendorPerformance: QuickInfoVendorPerformance[] = [...byVendor.entries()]
    .sort((a, b) => b[1].billed - a[1].billed)
    .map(([vendorId, entry]) => ({
      vendorId,
      name: entry.name,
      initials: initialsFrom(entry.name),
      billed: roundTo(entry.billed, 2),
      avgCollectionDays: averageOrNull(entry.paymentDays),
      recoveredPct: percentageOf(entry.collected, entry.billed),
      clientNames: [...entry.clients],
    }));

  // ── Product mix ─────────────────────────────────────────────────────
  const byProduct = new Map<number, { product: string; amount: number }>();
  for (const line of lineItems) {
    const entry = byProduct.get(line.FUInvcaruniId) ?? {
      product: line.invcaruni.CKDescripcion,
      amount: 0,
    };
    entry.amount += toNumber(line.FUVrNeto);
    byProduct.set(line.FUInvcaruniId, entry);
  }
  const productTotal = [...byProduct.values()].reduce(
    (sum, entry) => sum + entry.amount,
    0,
  );
  const productList: QuickInfoProductShare[] = [...byProduct.entries()]
    .sort((a, b) => b[1].amount - a[1].amount)
    .slice(0, productLimit)
    .map(([invcaruniId, entry]) => ({
      invcaruniId,
      product: entry.product,
      amount: roundTo(entry.amount, 2),
      percentage: percentageOf(entry.amount, productTotal),
    }));

  // ── KPIs ────────────────────────────────────────────────────────────
  const paymentDays = invoices
    .filter((invoice) => invoice.FGFechaPago !== null)
    .map((invoice) =>
      calendarDaysBetweenInTimezone(invoice.FGFechaCreado, invoice.FGFechaPago!),
    );
  const topClientEntry = rankedClients[0];

  return {
    kpis: {
      topClient: topClientEntry
        ? {
            clientId: topClientEntry[0],
            name: topClientEntry[1].name,
            amount: roundTo(topClientEntry[1].amount, 2),
            invoiceCount: topClientEntry[1].invoiceCount,
          }
        : null,
      activeClientCount: byClient.size,
      activeClientDelta: byClient.size - previousClientGroups.length,
      avgPaymentDays: averageOrNull(paymentDays),
    },
    topBuyers,
    salesByRegion,
    vendorPerformance,
    topProducts: {
      dominant: productList[0] ?? null,
      highestPrice: highestPriceLine
        ? {
            unitPrice: roundTo(toNumber(highestPriceLine.FUVrUnitario), 2),
            product: highestPriceLine.invcaruni.CKDescripcion,
            clientName: clientNameOf(highestPriceLine.facturag.cltemae),
            date: toIsoDate(highestPriceLine.facturag.FGFechaCreado)!,
          }
        : null,
      list: productList,
    },
  };
};
