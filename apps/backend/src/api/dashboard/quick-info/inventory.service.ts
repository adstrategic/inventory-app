import { prisma } from "../../../core/db.js";
import { EstadoPackageList } from "../../../generated/prisma/client.js";
import { roundTo } from "../dio.js";
import { getInventoryDashboard } from "../dashboard.service.js";
import type {
  QuickInfoInventoryResponse,
  QuickInfoLot,
  QuickInfoStockByProduct,
} from "./quick-info.types.js";
import {
  percentageOf,
  resolvePeriodRange,
  toIsoDate,
  toNumber,
} from "./quick-info.shared.js";

export interface QuickInfoInventoryParams {
  organizationId: string;
  mes: number;
  ano: number;
  productLimit: number;
  lotLimit: number;
}

/**
 * Neutral filter set for the reused inventory dashboard.
 *
 * `productSummaries` is a paginated slice, and we rank products by stock across
 * the whole catalogue, so the product page size is set high enough to return
 * everything in one page. The lot table is unused here, hence the page size of
 * one. These bypass the HTTP validator's caps deliberately — the call is
 * in-process, not a request.
 */
const UNFILTERED = {
  dateRange: "6m",
  country: "All",
  product: "All",
  group: "All",
  search: "",
  lotSearch: "",
  productPage: 1,
  productLimit: 10_000,
  lotPage: 1,
  lotLimit: 1,
} as const;

export const getQuickInfoInventory = async (
  params: QuickInfoInventoryParams,
): Promise<QuickInfoInventoryResponse> => {
  const { organizationId, mes, ano, productLimit, lotLimit } = params;
  const period = resolvePeriodRange(mes, ano);

  const [inventory, lotsThisMonth, recentLots] = await Promise.all([
    // Reused so stock units and DIO match the Inventory dashboard exactly.
    getInventoryDashboard({ ...UNFILTERED, organizationId, mes, ano }),
    prisma.packageListG.count({
      where: {
        PLGOrganizationId: organizationId,
        PLGFechaRecepcion: { gte: period.start, lt: period.end },
      },
    }),
    prisma.packageListG.findMany({
      where: { PLGOrganizationId: organizationId },
      orderBy: { PLGFechaRecepcion: "desc" },
      take: lotLimit,
      select: {
        PLGId: true,
        PLGOrgSecuencia: true,
        PLGEstado: true,
        PLGFechaRecepcion: true,
        purchaseOrderG: { select: { mproved: { select: { MPDescripcion: true } } } },
        payableInvoice: { select: { PIGValorTotalAjustado: true } },
        packageListU: { select: { PLUCantidad: true } },
      },
    }),
  ]);

  const toLot = (lot: (typeof recentLots)[number]): QuickInfoLot => ({
    packageListId: lot.PLGId,
    orgSecuencia: lot.PLGOrgSecuencia,
    supplierName: lot.purchaseOrderG.mproved.MPDescripcion,
    receptionDate: toIsoDate(lot.PLGFechaRecepcion)!,
    quantity: roundTo(
      lot.packageListU.reduce((sum, item) => sum + toNumber(item.PLUCantidad), 0),
      2,
    ),
    costUsd: lot.payableInvoice
      ? roundTo(toNumber(lot.payableInvoice.PIGValorTotalAjustado), 2)
      : null,
    status:
      lot.PLGEstado === EstadoPackageList.INVOICED ? "costed" : "pendingCost",
  });

  const latestLots = recentLots.map(toLot);

  // stockUnits is the sum of every product's closing stock, so percentages here
  // and the headline KPI share one denominator.
  const totalStock = inventory.kpis.stockUnits;

  const stockByProduct: QuickInfoStockByProduct[] = [...inventory.productSummaries]
    .filter((product) => product.invEnd > 0)
    .sort((a, b) => b.invEnd - a.invEnd)
    .slice(0, productLimit)
    .map((product) => ({
      invcaruniId: product.invcaruniId,
      product: product.product,
      stock: roundTo(product.invEnd, 2),
      percentage: percentageOf(product.invEnd, totalStock),
    }));

  return {
    kpis: {
      stockUnits: inventory.kpis.stockUnits,
      globalDio: inventory.kpis.globalDio,
      lotsThisMonth,
      lastLot: latestLots[0] ?? null,
    },
    stockByProduct,
    latestLots,
  };
};
