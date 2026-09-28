import { prisma } from "../../core/db.js";
import {
  EstadoFactura,
  EstadoPayableInvoice,
  MovCXCType,
  MovCXPType,
  Prisma,
  TipoPago,
} from "../../generated/prisma/client.js";
import type {
  BillingDashboardQueryDto,
  DashboardQueryDto,
  PayablesDashboardQueryDto,
} from "./dashboard.validator.js";
import { computeItemDio, computeWeightedGlobalDio, roundTo } from "./dio.js";

const getPeriodDays = (dateRange: DashboardQueryDto["dateRange"]): number => {
  if (dateRange === "30d") return 30;
  if (dateRange === "60d") return 60;
  if (dateRange === "90d") return 90;
  if (dateRange === "1y") return 365;
  return 180;
};

const buildStockKey = (productId: number, almacenId: number): string =>
  `${productId}:${almacenId}`;

const sumProductSummariesTotals = (
  items: Array<{
    invIni: number;
    inputs: number;
    inputsUSD: number;
    outputs: number;
    outputsUSD: number;
    adjustmentsUSD: number;
    invEnd: number;
    stockValue: number;
    totalValueLastCost: number;
  }>,
) => ({
  invIni: roundTo(items.reduce((acc, p) => acc + p.invIni, 0), 2),
  inputs: roundTo(items.reduce((acc, p) => acc + p.inputs, 0), 2),
  inputsUSD: roundTo(items.reduce((acc, p) => acc + p.inputsUSD, 0), 2),
  outputs: roundTo(items.reduce((acc, p) => acc + p.outputs, 0), 2),
  outputsUSD: roundTo(items.reduce((acc, p) => acc + p.outputsUSD, 0), 2),
  adjustmentsUSD: roundTo(
    items.reduce((acc, p) => acc + p.adjustmentsUSD, 0),
    2,
  ),
  invEnd: roundTo(items.reduce((acc, p) => acc + p.invEnd, 0), 2),
  stockValue: roundTo(items.reduce((acc, p) => acc + p.stockValue, 0), 2),
  totalValueLastCost: roundTo(
    items.reduce((acc, p) => acc + p.totalValueLastCost, 0),
    2,
  ),
});

const sumLotBreakdownTotals = (items: InventoryDashboardRow[]) => ({
  invIni: roundTo(items.reduce((acc, row) => acc + row.invIni, 0), 2),
  inputs: roundTo(items.reduce((acc, row) => acc + row.inputs, 0), 2),
  outputs: roundTo(items.reduce((acc, row) => acc + row.outputs, 0), 2),
  invEnd: roundTo(items.reduce((acc, row) => acc + row.stock, 0), 2),
});

export interface InventoryDashboardRow {
  id: string;
  code: string;
  product: string;
  group: string;
  lot: string;
  invIni: number;
  inputs: number;
  outputs: number;
  stock: number;
  purchaseDate: string;
  countryOfOrigin: string;
  unitCostUSD: number;
  totalValueUSD: number;
  minStock: number;
  dio: number;
  measurementUnit?: string;
}

export interface InventoryKardexTableRow {
  id: string;
  code: string;
  product: string;
  group: string;
  unit: string;
  invEnd: number;
  avgCost: number;
  lastCost: number;
  totalValueAvgCost: number;
  totalValueLastCost: number;
  minStock: number;
}

export interface InventoryDashboardResponse {
  kpis: {
    stockUnits: number;
    totalValueUsd: number;
    avgCostUsd: number;
    totalValueAtAvgCostUsd: number;
    totalValueAtEntryCostUsd: number;
    globalDio: number;
    deltas: {
      stockUnits: number;
      totalValueUsd: number;
      avgCostUsd: number;
      totalValueAtAvgCostUsd: number;
      totalValueAtEntryCostUsd: number;
      globalDio: number;
    };
  };
  rows: InventoryDashboardRow[];
  kardexTableRows: InventoryKardexTableRow[];
  productSummaries: Array<{
    id: string;
    invcaruniId: number;
    code: string;
    product: string;
    group: string;
    unit: string;
    invIni: number;
    inputs: number;
    inputsUSD: number;
    outputs: number;
    outputsUSD: number;
    adjustmentsUSD: number;
    invEnd: number;
    entryUnitCost: number;
    avgCost: number;
    lastCost: number;
    totalValueEntryCost: number;
    stockValue: number;
    totalValueLastCost: number;
    minStock: number;
  }>;
  productSummariesTotals: {
    invIni: number;
    inputs: number;
    inputsUSD: number;
    outputs: number;
    outputsUSD: number;
    adjustmentsUSD: number;
    invEnd: number;
    stockValue: number;
    totalValueLastCost: number;
  };
  lotBreakdownTotals: {
    invIni: number;
    inputs: number;
    outputs: number;
    invEnd: number;
  };
  originBreakdown: Array<{ country: string; stock: number; percentage: number }>;
  rotationSeries: Array<{ date: string; product: string; dio: number; stock: number }>;
  filterOptions: {
    countries: string[];
    products: string[];
    groups: string[];
  };
  pagination: {
    products: {
      page: number;
      limit: number;
      totalItems: number;
      totalPages: number;
    };
    lots: {
      page: number;
      limit: number;
      totalItems: number;
      totalPages: number;
    };
  };
}

export interface BillingDashboardRow {
  id: string;
  invoice_number: string;
  client: string;
  issue_date: string;
  due_date: string;
  total: number;
  balance: number;
  status: "paid" | "pending" | "overdue";
  payment_method: "Bank Transfer" | "Credit Card" | "Check" | "Cash" | null;
  notes?: string;
}

export interface BillingDashboardResponse {
  rows: BillingDashboardRow[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  kpis: {
    totalInvoices: number;
    totalRevenue: number;
    paidAmount: number;
    outstandingAmount: number;
  };
  statusStats: {
    paid: number;
    pending: number;
    overdue: number;
  };
  methodData: Array<{
    method: "Bank Transfer" | "Credit Card" | "Check" | "Cash";
    amount: number;
  }>;
  monthlyData: Array<{
    month: string;
    revenue: number;
    paid: number;
  }>;
  filterOptions: {
    clients: string[];
    vendors: string[];
  };
}

const dbPaymentToUi: Partial<Record<TipoPago, BillingDashboardRow["payment_method"]>> = {
  [TipoPago.TRANSFER]: "Bank Transfer",
  [TipoPago.CREDIT_CARD]: "Credit Card",
  [TipoPago.CHECK]: "Check",
  [TipoPago.CONTADO]: "Cash",
};

const toMonthLabel = (date: Date): string =>
  new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" }).format(date);

const toDateOnly = (date: Date): string => date.toISOString().slice(0, 10);

const sortMonthKeys = (keys: string[]): string[] =>
  keys.sort(
    (a, b) => new Date(`01 ${a}`).getTime() - new Date(`01 ${b}`).getTime(),
  );

const buildBillingWhere = (
  params: BillingDashboardQueryDto & { organizationId: string },
): Prisma.FacturagWhereInput => {
  const { organizationId, search, status, client, vendor, dateFrom, dateTo } = params;
  const where: Prisma.FacturagWhereInput = {
    FGOrganizationId: organizationId,
    FGEstado: { not: EstadoFactura.VOIDED },
  };
  const getAndConditions = (): Prisma.FacturagWhereInput[] => {
    if (!where.AND) return [];
    return Array.isArray(where.AND) ? where.AND : [where.AND];
  };

  if (status === "paid") {
    where.OR = [{ FGEstado: EstadoFactura.PAID }, { FGSaldo: { lte: 0 } }];
  } else if (status === "overdue") {
    where.FGEstado = EstadoFactura.OVERDUE;
  } else if (status === "pending") {
    where.AND = [{ FGEstado: EstadoFactura.ACTIVE }, { FGSaldo: { gt: 0 } }];
  }

  if (client !== "All") {
    where.AND = [
      ...getAndConditions(),
      {
        cltemae: {
          OR: [
            { CRazonSocial: { equals: client, mode: "insensitive" } },
            { CNombreCliente: { equals: client, mode: "insensitive" } },
          ],
        },
      },
    ];
  }

  if (vendor !== "All") {
    where.AND = [
      ...getAndConditions(),
      {
        vendedor: {
          VNombre: { equals: vendor, mode: "insensitive" },
        },
      },
    ];
  }

  if (search) {
    const value = search.trim();
    const maybeNumber = parseInt(value, 10);
    const searchConditions: Prisma.FacturagWhereInput[] = [
      { FGPurchaseOrder: { contains: value, mode: "insensitive" } },
      { cltemae: { CRazonSocial: { contains: value, mode: "insensitive" } } },
      { cltemae: { CNombreCliente: { contains: value, mode: "insensitive" } } },
      { vendedor: { VNombre: { contains: value, mode: "insensitive" } } },
    ];
    if (!Number.isNaN(maybeNumber)) {
      searchConditions.push({ FGNro: maybeNumber });
      searchConditions.push({ FGOrgSecuencia: maybeNumber });
    }
    where.AND = [...getAndConditions(), { OR: searchConditions }];
  }

  if (dateFrom || dateTo) {
    where.FGFechaCreado = {};
    if (dateFrom) where.FGFechaCreado.gte = dateFrom;
    if (dateTo) where.FGFechaCreado.lte = dateTo;
  }

  return where;
};

export const getInventoryDashboard = async (
  params: DashboardQueryDto & { organizationId: string; mes: number; ano: number },
): Promise<InventoryDashboardResponse> => {
  const {
    organizationId,
    mes,
    ano,
    country,
    product,
    invcaruniId,
    group,
    search: searchParam,
    lotSearch,
    dateRange,
    productPage,
    productLimit,
    lotPage,
    lotLimit,
  } = params;
  const periodDays = getPeriodDays(dateRange);
  const now = new Date();
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - periodDays);
  const invcaruniWhere = {
    // When a specific product ID is provided prefer it over the name string —
    // avoids matching multiple products that share the same CKDescripcion.
    ...(invcaruniId
      ? { CKId: invcaruniId }
      : product !== "All"
        ? { CKDescripcion: product }
        : {}),
    ...(group !== "All" ? { grupo: { GDescripcion: group } } : {}),
    ...(country !== "All" ? { origenPais: { nombre: country } } : {}),
  };

  const lotWhereBase = {
    KLOrganizationId: organizationId,
    KLMes: mes,
    KLAno: ano,
    kardex: {
      invcaruni: invcaruniWhere,
    },
  };
  const lotWhere = lotWhereBase;

  const lotes = await prisma.kardexLote.findMany({
    where: lotWhere,
    include: {
      kardex: {
        select: {
          KId: true,
          KInvcaruniId: true,
          KAlmacenId: true,
          KExistenciaFin: true,
          KEntradas: true,
          KSalidas: true,
          KExistenciaMin: true,
          KCostoPromedio: true,
          KCostoUltimo: true,
          invcaruni: {
            select: {
              CKCodigo: true,
              CKDescripcion: true,
              grupo: { select: { GDescripcion: true } },
              origenPais: { select: { nombre: true } },
              unidadDeMedida: { select: { UMNombre: true, UMDescripcion: true } },
            },
          },
        },
      },
    },
    orderBy: [{ KLFechaUltimaEntrada: "desc" }, { KLId: "desc" }],
  });

  // Product summaries from Kardex directly — one row per product/warehouse/period.
  // Avoids the semantic mismatch of KardexLote where KLValorCostoUltimo = entries × lastCost,
  // not ending stock × lastCost. With Kardex we compute: KExistenciaFin × KCostoUltimo.
  const kardexRows = await prisma.kardex.findMany({
    where: {
      KOrganizationId: organizationId,
      KMes: mes,
      KAno: ano,
      invcaruni: invcaruniWhere,
    },
    include: {
      invcaruni: {
        select: {
          CKCodigo: true,
          CKDescripcion: true,
          grupo: { select: { GDescripcion: true } },
          origenPais: { select: { nombre: true } },
          unidadDeMedida: { select: { UMNombre: true, UMDescripcion: true } },
        },
      },
    },
  });

  const filterOptions = {
    countries: Array.from(
      new Set(kardexRows.map((k) => k.invcaruni.origenPais.nombre)),
    ).sort(),
    products: Array.from(new Set(kardexRows.map((k) => k.invcaruni.CKDescripcion))).sort(),
    groups: Array.from(
      new Set(kardexRows.map((k) => k.invcaruni.grupo.GDescripcion)),
    ).sort(),
  };

  const stockByProductAlmacen = new Map<
    string,
    { endingStock: number; productId: number; almacenId: number }
  >();
  for (const lote of lotes) {
    const key = buildStockKey(lote.kardex.KInvcaruniId, lote.kardex.KAlmacenId);
    const current = stockByProductAlmacen.get(key) ?? {
      endingStock: 0,
      productId: lote.kardex.KInvcaruniId,
      almacenId: lote.kardex.KAlmacenId,
    };
    current.endingStock += Number(lote.KLExistenciaFin);
    stockByProductAlmacen.set(key, current);
  }

  const productIds = Array.from(
    new Set(lotes.map((l) => l.kardex.KInvcaruniId)),
  );
  const almacenIds = Array.from(new Set(lotes.map((l) => l.kardex.KAlmacenId)));

  const movimientos =
    productIds.length > 0 && almacenIds.length > 0
      ? await prisma.movkar.findMany({
          where: {
            MVOrganizationId: organizationId,
            MVInvcaruniId: { in: productIds },
            MVAlmacenId: { in: almacenIds },
            MVFecha: {
              gte: cutoff,
              lte: now,
            },
            tmovkar: {
              TTipo: { in: [1, 2] },
            },
          },
          select: {
            MVInvcaruniId: true,
            MVAlmacenId: true,
            MVCantidad: true,
            tmovkar: { select: { TTipo: true } },
          },
        })
      : [];

  const flowByProductAlmacen = new Map<string, { inflow: number; outflow: number }>();
  for (const mov of movimientos) {
    const key = buildStockKey(mov.MVInvcaruniId, mov.MVAlmacenId);
    const current = flowByProductAlmacen.get(key) ?? { inflow: 0, outflow: 0 };
    if (mov.tmovkar.TTipo === 1) {
      current.inflow += Number(mov.MVCantidad);
    } else if (mov.tmovkar.TTipo === 2) {
      current.outflow += Number(mov.MVCantidad);
    }
    flowByProductAlmacen.set(key, current);
  }

  const dioByProductAlmacen = new Map<string, number | null>();
  stockByProductAlmacen.forEach((stockInfo, key) => {
    const flow = flowByProductAlmacen.get(key) ?? { inflow: 0, outflow: 0 };
    const openingStock = Math.max(
      stockInfo.endingStock - flow.inflow + flow.outflow,
      0,
    );
    const dio = computeItemDio({
      openingStockUnits: openingStock,
      endingStockUnits: stockInfo.endingStock,
      outflowUnitsInPeriod: flow.outflow,
      periodDays,
    });
    dioByProductAlmacen.set(key, dio);
  });

  const allRows: InventoryDashboardRow[] = lotes.map((lote) => {
    const stock = Number(lote.KLExistenciaFin);
    const unitCostUSD = Number(lote.KLCostoPromedio);
    const stockKey = buildStockKey(lote.kardex.KInvcaruniId, lote.kardex.KAlmacenId);
    const rowDio = dioByProductAlmacen.get(stockKey) ?? null;

    return {
      id: String(lote.KLId),
      code: String(lote.kardex.invcaruni.CKCodigo),
      product: lote.kardex.invcaruni.CKDescripcion,
      group: lote.kardex.invcaruni.grupo.GDescripcion,
      lot: `${lote.KLLote}-${lote.KLNroDocumento}`,
      invIni: roundTo(Number(lote.KLExistenciaInicial), 2),
      inputs: Number(lote.KLEntradas),
      outputs: Number(lote.KLSalidas),
      stock: roundTo(stock, 2),
      purchaseDate: lote.KLFechaUltimaEntrada.toISOString().slice(0, 10),
      countryOfOrigin: lote.kardex.invcaruni.origenPais.nombre,
      unitCostUSD: roundTo(unitCostUSD, 2),
      totalValueUSD: roundTo(stock * unitCostUSD, 2),
      minStock: lote.kardex.KExistenciaMin,
      dio: rowDio ?? 0,
      measurementUnit:
        lote.kardex.invcaruni.unidadDeMedida.UMNombre ||
        lote.kardex.invcaruni.unidadDeMedida.UMDescripcion ||
        undefined,
    };
  });

  // Aggregate Kardex rows by product (sums across multiple warehouses for the same product).
  // stockValue and totalValueLastCost are computed as KExistenciaFin × cost — the correct
  // ending inventory value — not from the pre-stored KLValorCosto* fields which represent
  // entry costs and lose their meaning on opening-balance rows created by month-close.
  const productSummaryMap = new Map<
    string,
    {
      id: string;
      invcaruniId: number;
      code: string;
      product: string;
      group: string;
      unit: string;
      country: string;
      invIni: number;
      inputs: number;
      inputsUSD: number;
      outputs: number;
      outputsUSD: number;
      adjustmentsUSD: number;
      invEnd: number;
      stockValue: number;
      totalValueLastCost: number;
      minStock: number;
      unitAvgCost: number;
      unitLastCost: number;
    }
  >();

  for (const kardex of kardexRows) {
    const code = String(kardex.invcaruni.CKCodigo);
    const productName = kardex.invcaruni.CKDescripcion;
    const productKey = `${code}|${productName}`;
    const invEnd = Number(kardex.KExistenciaFin);

    const existing = productSummaryMap.get(productKey) ?? {
      id: productKey,
      invcaruniId: kardex.KInvcaruniId,
      code,
      product: productName,
      group: kardex.invcaruni.grupo.GDescripcion,
      unit:
        kardex.invcaruni.unidadDeMedida.UMNombre ||
        kardex.invcaruni.unidadDeMedida.UMDescripcion ||
        "UN",
      country: kardex.invcaruni.origenPais.nombre,
      invIni: 0,
      inputs: 0,
      inputsUSD: 0,
      outputs: 0,
      outputsUSD: 0,
      adjustmentsUSD: 0,
      invEnd: 0,
      stockValue: 0,
      totalValueLastCost: 0,
      minStock: 0,
      unitAvgCost: 0,
      unitLastCost: 0,
    };

    existing.invIni += Number(kardex.KExistenciaInicial);
    existing.inputs += Number(kardex.KEntradas);
    existing.inputsUSD += Number(kardex.KValorEntradas);
    existing.outputs += Number(kardex.KSalidas);
    existing.outputsUSD += Number(kardex.KValorSalidas);
    existing.adjustmentsUSD += Number(kardex.KValorAjustes);
    existing.invEnd += invEnd;
    existing.stockValue += Number(kardex.KLValorCostoPromedio);
    existing.totalValueLastCost += Number(kardex.KLValorCostoUltimo);
    existing.minStock = Math.max(existing.minStock, kardex.KExistenciaMin);
    existing.unitAvgCost = Number(kardex.KCostoPromedio);
    existing.unitLastCost = Number(kardex.KCostoUltimo);
    productSummaryMap.set(productKey, existing);
  }

  const mapProductSummary = (item: (typeof productSummaryMap extends Map<string, infer V> ? V : never)) => {
    const invEnd = roundTo(item.invEnd, 2);
    const inputs = roundTo(item.inputs, 2);
    const inputsUSD = roundTo(item.inputsUSD, 2);
    return {
      id: item.id,
      invcaruniId: item.invcaruniId,
      code: item.code,
      product: item.product,
      group: item.group,
      unit: item.unit,
      country: item.country,
      invIni: roundTo(item.invIni, 2),
      inputs,
      inputsUSD,
      outputs: roundTo(item.outputs, 2),
      outputsUSD: roundTo(item.outputsUSD, 2),
      adjustmentsUSD: roundTo(item.adjustmentsUSD, 2),
      invEnd,
      entryUnitCost:
        inputs > 0 ? roundTo(inputsUSD / inputs, 2) : 0,
      avgCost: roundTo(item.unitAvgCost, 2),
      lastCost: roundTo(item.unitLastCost, 2),
      totalValueEntryCost: inputsUSD,
      stockValue: roundTo(item.stockValue, 2),
      totalValueLastCost: roundTo(item.totalValueLastCost, 2),
      minStock: roundTo(item.minStock, 2),
    };
  };

  const allProductSummaries = Array.from(productSummaryMap.values()).map(
    mapProductSummary,
  );

  // KPIs sourced from Kardex-based product summaries for consistency
  const stockUnits = roundTo(allProductSummaries.reduce((acc, p) => acc + p.invEnd, 0), 2);
  const totalValueAtAvgCostUsd = roundTo(
    allProductSummaries.reduce((acc, p) => acc + p.stockValue, 0),
    2,
  );
  const totalValueAtEntryCostUsd = roundTo(
    allProductSummaries.reduce((acc, p) => acc + p.inputsUSD, 0),
    2,
  );
  const totalValueUsd = totalValueAtAvgCostUsd;
  const avgCostUsd =
    stockUnits > 0 ? roundTo(totalValueAtAvgCostUsd / stockUnits, 2) : 0;
  const globalDio = computeWeightedGlobalDio(
    allRows.map((row) => ({ dio: row.dio > 0 ? row.dio : null, stock: row.stock })),
  );

  const originMap = new Map<string, number>();
  for (const row of allRows) {
    originMap.set(row.countryOfOrigin, (originMap.get(row.countryOfOrigin) ?? 0) + row.stock);
  }
  const originBreakdown = Array.from(originMap.entries())
    .map(([country, stock]) => ({
      country,
      stock: roundTo(stock, 2),
      percentage: stockUnits > 0 ? roundTo((stock / stockUnits) * 100, 2) : 0,
    }))
    .sort((a, b) => b.stock - a.stock);

  const rotationSeries = allRows.map((row) => ({
    date: row.purchaseDate,
    product: row.product,
    dio: row.dio,
    stock: row.stock,
  }));

  const searchQuery = (searchParam ?? "").trim().toLowerCase();
  const filteredProductSummaries =
    searchQuery.length > 0
      ? allProductSummaries.filter(
          (p) =>
            p.product.toLowerCase().includes(searchQuery) ||
            p.code.toLowerCase().includes(searchQuery) ||
            p.group.toLowerCase().includes(searchQuery),
        )
      : allProductSummaries;

  const totalProductItems = filteredProductSummaries.length;
  const totalProductPages = Math.max(1, Math.ceil(totalProductItems / productLimit));
  const safeProductPage = Math.min(Math.max(1, productPage), totalProductPages);
  const productStart = (safeProductPage - 1) * productLimit;
  const productSummaries = filteredProductSummaries.slice(
    productStart,
    productStart + productLimit,
  );

  const lotSearchQuery = (lotSearch ?? "").trim().toLowerCase();
  const filteredLotRows = lotSearchQuery
    ? allRows.filter((r) => r.lot.toLowerCase().includes(lotSearchQuery))
    : allRows;

  const totalLotItems = filteredLotRows.length;
  const totalLotPages = Math.max(1, Math.ceil(totalLotItems / lotLimit));
  const safeLotPage = Math.min(Math.max(1, lotPage), totalLotPages);
  const lotStart = (safeLotPage - 1) * lotLimit;
  const rows = filteredLotRows.slice(lotStart, lotStart + lotLimit);

  // Footer totals: full filtered dataset (not the current page slice)
  const productSummariesTotals = sumProductSummariesTotals(
    filteredProductSummaries,
  );
  const lotBreakdownTotals = sumLotBreakdownTotals(filteredLotRows);

  // Product-scoped kardex table (inventory UI); independent of lot page
  const kardexTableRows: InventoryKardexTableRow[] = productSummaries.map(
    (item) => ({
      id: item.id,
      code: item.code,
      product: item.product,
      group: item.group,
      unit: item.unit,
      invEnd: item.invEnd,
      avgCost: item.avgCost,
      lastCost: item.lastCost,
      totalValueAvgCost: item.stockValue,
      totalValueLastCost: item.totalValueLastCost,
      minStock: item.minStock,
    }),
  );

  return {
    kpis: {
      stockUnits,
      totalValueUsd,
      avgCostUsd,
      totalValueAtAvgCostUsd,
      totalValueAtEntryCostUsd,
      globalDio: globalDio ?? 0,
      deltas: {
        stockUnits: 0,
        totalValueUsd: 0,
        avgCostUsd: 0,
        totalValueAtAvgCostUsd: 0,
        totalValueAtEntryCostUsd: 0,
        globalDio: 0,
      },
    },
    rows,
    kardexTableRows,
    productSummaries,
    productSummariesTotals,
    lotBreakdownTotals,
    originBreakdown,
    rotationSeries,
    filterOptions,
    pagination: {
      products: {
        page: safeProductPage,
        limit: productLimit,
        totalItems: totalProductItems,
        totalPages: totalProductPages,
      },
      lots: {
        page: safeLotPage,
        limit: lotLimit,
        totalItems: totalLotItems,
        totalPages: totalLotPages,
      },
    },
  };
};

export const getBillingDashboard = async (
  params: BillingDashboardQueryDto & { organizationId: string },
): Promise<BillingDashboardResponse> => {
  const { page, pageSize, organizationId } = params;
  const skip = (page - 1) * pageSize;

  const where = buildBillingWhere(params);

  const [totalItems, invoicesPage, invoicesForAggregation] = await prisma.$transaction([
    prisma.facturag.count({ where }),
    prisma.facturag.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { FGFechaCreado: "desc" },
      include: {
        cltemae: { select: { CRazonSocial: true, CNombreCliente: true } },
        vendedor: { select: { VNombre: true } },
        movCXC: {
          where: { MCMovementType: MovCXCType.PAYMENT },
          orderBy: { MCFecha: "desc" },
          select: { MCTipoPago: true, MCValor: true, MCFecha: true },
        },
      },
    }),
    prisma.facturag.findMany({
      where,
      orderBy: { FGFechaCreado: "asc" },
      include: {
        cltemae: { select: { CRazonSocial: true, CNombreCliente: true } },
        vendedor: { select: { VNombre: true } },
        movCXC: {
          where: { MCMovementType: MovCXCType.PAYMENT },
          select: { MCTipoPago: true, MCValor: true, MCFecha: true },
        },
      },
    }),
  ]);

  const toClientName = (invoice: (typeof invoicesPage)[number]): string =>
    invoice.cltemae.CRazonSocial || invoice.cltemae.CNombreCliente || "Unknown client";

  const rows: BillingDashboardRow[] = invoicesPage.map((invoice) => {
    const latestPaymentType = invoice.movCXC[0]?.MCTipoPago;
    const paymentMethod = latestPaymentType ? (dbPaymentToUi[latestPaymentType] ?? null) : null;
    const total = Number(invoice.FGValorTotalAjustado);
    const balance = Number(invoice.FGSaldo);

    let status: BillingDashboardRow["status"] = "pending";
    if (invoice.FGEstado === EstadoFactura.OVERDUE) status = "overdue";
    else if (invoice.FGEstado === EstadoFactura.PAID || balance <= 0) status = "paid";

    return {
      id: String(invoice.FGId),
      invoice_number: `INV-${invoice.FGNro}`,
      client: toClientName(invoice),
      issue_date: toDateOnly(invoice.FGFechaCreado),
      due_date: toDateOnly(invoice.FGFechaVencimiento),
      total: roundTo(total, 2),
      balance: roundTo(balance, 2),
      status,
      payment_method: paymentMethod,
      notes: invoice.FGPurchaseOrder ?? undefined,
    };
  });

  const totalRevenue = roundTo(
    invoicesForAggregation.reduce((sum, invoice) => sum + Number(invoice.FGValorTotalAjustado), 0),
    2,
  );
  const outstandingAmount = roundTo(
    invoicesForAggregation.reduce((sum, invoice) => {
      const balance = Number(invoice.FGSaldo);
      return sum + (balance > 0 ? balance : 0);
    }, 0),
    2,
  );
  const paidAmount = roundTo(Math.max(totalRevenue - outstandingAmount, 0), 2);

  const statusStats = invoicesForAggregation.reduce(
    (acc, invoice) => {
      const balance = Number(invoice.FGSaldo);
      if (invoice.FGEstado === EstadoFactura.OVERDUE) acc.overdue += 1;
      else if (invoice.FGEstado === EstadoFactura.PAID || balance <= 0) acc.paid += 1;
      else acc.pending += 1;
      return acc;
    },
    { paid: 0, pending: 0, overdue: 0 },
  );

  const methodAccumulator = new Map<
    "Bank Transfer" | "Credit Card" | "Check" | "Cash",
    number
  >();
  const monthlyRevenueMap = new Map<string, { revenue: number; paid: number }>();

  for (const invoice of invoicesForAggregation) {
    const month = toMonthLabel(invoice.FGFechaCreado);
    const monthValue = monthlyRevenueMap.get(month) ?? { revenue: 0, paid: 0 };
    monthValue.revenue += Number(invoice.FGValorTotalAjustado);

    for (const payment of invoice.movCXC) {
      const uiMethod = dbPaymentToUi[payment.MCTipoPago];
      if (uiMethod) {
        methodAccumulator.set(
          uiMethod,
          (methodAccumulator.get(uiMethod) ?? 0) + Number(payment.MCValor),
        );
      }
      const paidMonth = toMonthLabel(payment.MCFecha);
      const paidMonthValue = monthlyRevenueMap.get(paidMonth) ?? { revenue: 0, paid: 0 };
      paidMonthValue.paid += Number(payment.MCValor);
      monthlyRevenueMap.set(paidMonth, paidMonthValue);
    }

    monthlyRevenueMap.set(month, monthValue);
  }

  const monthlyData = sortMonthKeys(Array.from(monthlyRevenueMap.keys())).map((month) => ({
    month,
    revenue: roundTo(monthlyRevenueMap.get(month)?.revenue ?? 0, 2),
    paid: roundTo(monthlyRevenueMap.get(month)?.paid ?? 0, 2),
  }));

  const methodData = Array.from(methodAccumulator.entries()).map(([method, amount]) => ({
    method,
    amount: roundTo(amount, 2),
  }));

  const clients = Array.from(
    new Set(
      invoicesForAggregation.map((invoice) =>
        invoice.cltemae.CRazonSocial || invoice.cltemae.CNombreCliente || "Unknown client",
      ),
    ),
  ).sort((a, b) => a.localeCompare(b));
  const vendors = Array.from(
    new Set(
      invoicesForAggregation
        .map((invoice) => invoice.vendedor?.VNombre)
        .filter((vendorName): vendorName is string => Boolean(vendorName)),
    ),
  ).sort((a, b) => a.localeCompare(b));

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  return {
    rows,
    pagination: {
      page,
      pageSize,
      totalItems,
      totalPages,
    },
    kpis: {
      totalInvoices: totalItems,
      totalRevenue,
      paidAmount,
      outstandingAmount,
    },
    statusStats,
    methodData,
    monthlyData,
    filterOptions: {
      clients,
      vendors,
    },
  };
};

// ============================================
// ACCOUNTS PAYABLE DASHBOARD
// ============================================

// MovCXP carries a wallet relation, so wallet payments are real on the payable
// side and get their own bucket (unlike dbPaymentToUi, which drops them).
type PayablesPaymentMethod =
  | "Bank Transfer"
  | "Credit Card"
  | "Check"
  | "Cash"
  | "Wallet";

export interface PayablesDashboardRow {
  id: string;
  /** PIGOrgSecuencia — the drill-down key for /accounts-payable/:secuencia. */
  secuencia: number;
  invoice_number: string;
  /** The supplier's own document number — how AP reconciles the invoice. */
  supplier_invoice_number: string | null;
  supplier: string;
  issue_date: string;
  /** Nullable here, unlike Facturag.FGFechaVencimiento. */
  due_date: string | null;
  total: number;
  balance: number;
  status: "paid" | "pending" | "overdue";
  payment_method: PayablesPaymentMethod | null;
  purchase_orders: string[];
  purchase_order_type: "MAIN" | "SECONDARY" | null;
}

export interface PayablesDashboardResponse {
  rows: PayablesDashboardRow[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  // These are amounts owed, not earned — hence "payable" rather than "revenue".
  kpis: {
    totalInvoices: number;
    totalPayable: number;
    paidAmount: number;
    outstandingAmount: number;
  };
  statusStats: {
    paid: number;
    pending: number;
    overdue: number;
  };
  methodData: Array<{
    method: PayablesPaymentMethod;
    amount: number;
  }>;
  monthlyData: Array<{
    month: string;
    billed: number;
    paid: number;
  }>;
  filterOptions: {
    suppliers: string[];
  };
}

const cxpPaymentToUi: Partial<Record<TipoPago, PayablesPaymentMethod>> = {
  [TipoPago.TRANSFER]: "Bank Transfer",
  [TipoPago.CREDIT_CARD]: "Credit Card",
  [TipoPago.CHECK]: "Check",
  [TipoPago.CONTADO]: "Cash",
  [TipoPago.WALLET]: "Wallet",
};

/**
 * EstadoPayableInvoice has no OVERDUE member, so the overdue/pending split is
 * derived from the due date. `now` is passed in so the where clause, the row
 * mapping and the status counters all agree on a single instant.
 */
const derivePayableStatus = (
  invoice: { PIGEstado: EstadoPayableInvoice; PIGFechaVencimiento: Date | null },
  balance: number,
  now: Date,
): PayablesDashboardRow["status"] => {
  if (invoice.PIGEstado === EstadoPayableInvoice.PAID || balance <= 0) {
    return "paid";
  }
  if (invoice.PIGFechaVencimiento && invoice.PIGFechaVencimiento < now) {
    return "overdue";
  }
  return "pending";
};

const buildPayablesWhere = (
  params: PayablesDashboardQueryDto & { organizationId: string },
  now: Date,
): Prisma.PayableInvoiceGWhereInput => {
  const {
    organizationId,
    search,
    status,
    supplier,
    purchaseOrderType,
    dateFrom,
    dateTo,
  } = params;
  const where: Prisma.PayableInvoiceGWhereInput = {
    PIGOrganizationId: organizationId,
    PIGEstado: { not: EstadoPayableInvoice.VOIDED },
  };
  const getAndConditions = (): Prisma.PayableInvoiceGWhereInput[] => {
    if (!where.AND) return [];
    return Array.isArray(where.AND) ? where.AND : [where.AND];
  };

  if (status === "paid") {
    where.OR = [
      { PIGEstado: EstadoPayableInvoice.PAID },
      { PIGSaldo: { lte: 0 } },
    ];
  } else if (status === "overdue") {
    where.AND = [
      { PIGEstado: EstadoPayableInvoice.ACTIVE },
      { PIGSaldo: { gt: 0 } },
      { PIGFechaVencimiento: { lt: now } },
    ];
  } else if (status === "pending") {
    where.AND = [
      { PIGEstado: EstadoPayableInvoice.ACTIVE },
      { PIGSaldo: { gt: 0 } },
      {
        OR: [
          { PIGFechaVencimiento: null },
          { PIGFechaVencimiento: { gte: now } },
        ],
      },
    ];
  }

  if (supplier !== "All") {
    where.AND = [
      ...getAndConditions(),
      {
        mproved: {
          MPDescripcion: { equals: supplier, mode: "insensitive" },
        },
      },
    ];
  }

  // MAIN invoices reach their POs through the package-list join; SECONDARY ones
  // keep the direct link — so both paths have to be checked.
  if (purchaseOrderType !== "All") {
    where.AND = [
      ...getAndConditions(),
      {
        OR: [
          { purchaseOrderG: { POGTipo: purchaseOrderType } },
          {
            purchaseOrders: {
              some: { purchaseOrderG: { POGTipo: purchaseOrderType } },
            },
          },
        ],
      },
    ];
  }

  if (search) {
    const value = search.trim();
    const maybeNumber = parseInt(value, 10);
    const searchConditions: Prisma.PayableInvoiceGWhereInput[] = [
      { PIGNroFactura: { contains: value, mode: "insensitive" } },
      { mproved: { MPDescripcion: { contains: value, mode: "insensitive" } } },
    ];
    if (!Number.isNaN(maybeNumber)) {
      searchConditions.push({ PIGNro: maybeNumber });
      searchConditions.push({ PIGOrgSecuencia: maybeNumber });
    }
    where.AND = [...getAndConditions(), { OR: searchConditions }];
  }

  if (dateFrom || dateTo) {
    where.PIGFechaCreado = {};
    if (dateFrom) where.PIGFechaCreado.gte = dateFrom;
    if (dateTo) where.PIGFechaCreado.lte = dateTo;
  }

  return where;
};

export const getPayablesDashboard = async (
  params: PayablesDashboardQueryDto & { organizationId: string },
): Promise<PayablesDashboardResponse> => {
  const { page, pageSize } = params;
  const skip = (page - 1) * pageSize;
  const now = new Date();
  const where = buildPayablesWhere(params, now);

  // Payments only. MovCXP also stores credit and debit notes, which must not be
  // counted as money paid.
  const paymentsOnly = {
    where: { MCPMovementType: MovCXPType.PAYMENT },
    select: { MCPTipoPago: true, MCPValor: true, MCPFecha: true },
  } as const;

  const purchaseOrderInclude = {
    mproved: { select: { MPDescripcion: true } },
    purchaseOrderG: { select: { POGNro: true, POGTipo: true } },
    purchaseOrders: {
      select: {
        purchaseOrderG: { select: { POGNro: true, POGTipo: true } },
      },
    },
  } as const;

  const [totalItems, invoicesPage, invoicesForAggregation] =
    await prisma.$transaction([
      prisma.payableInvoiceG.count({ where }),
      prisma.payableInvoiceG.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { PIGFechaCreado: "desc" },
        include: {
          ...purchaseOrderInclude,
          // Latest first: the most recent payment names the row's method.
          movCXP: { ...paymentsOnly, orderBy: { MCPFecha: "desc" } },
        },
      }),
      prisma.payableInvoiceG.findMany({
        where,
        orderBy: { PIGFechaCreado: "asc" },
        include: {
          mproved: { select: { MPDescripcion: true } },
          movCXP: paymentsOnly,
        },
      }),
    ]);

  const rows: PayablesDashboardRow[] = invoicesPage.map((invoice) => {
    const latestPaymentType = invoice.movCXP[0]?.MCPTipoPago;
    const paymentMethod = latestPaymentType
      ? (cxpPaymentToUi[latestPaymentType] ?? null)
      : null;
    const total = Number(invoice.PIGValorTotalAjustado);
    const balance = Number(invoice.PIGSaldo);

    // POs come from the join for MAIN invoices, the direct link for SECONDARY.
    const linkedOrders = invoice.purchaseOrders
      .map((link) => link.purchaseOrderG?.POGNro)
      .filter((nro): nro is number => nro != null);
    const purchaseOrders =
      linkedOrders.length > 0
        ? linkedOrders.map((nro) => `#${nro}`)
        : invoice.purchaseOrderG
          ? [`#${invoice.purchaseOrderG.POGNro}`]
          : [];

    return {
      id: String(invoice.PIGId),
      secuencia: invoice.PIGOrgSecuencia,
      invoice_number: `AP-${invoice.PIGNro}`,
      supplier_invoice_number: invoice.PIGNroFactura,
      supplier: invoice.mproved.MPDescripcion || "Unknown supplier",
      issue_date: toDateOnly(invoice.PIGFechaCreado),
      due_date: invoice.PIGFechaVencimiento
        ? toDateOnly(invoice.PIGFechaVencimiento)
        : null,
      total: roundTo(total, 2),
      balance: roundTo(balance, 2),
      status: derivePayableStatus(invoice, balance, now),
      payment_method: paymentMethod,
      purchase_orders: purchaseOrders,
      purchase_order_type:
        invoice.purchaseOrderG?.POGTipo ??
        invoice.purchaseOrders[0]?.purchaseOrderG?.POGTipo ??
        null,
    };
  });

  const totalPayable = roundTo(
    invoicesForAggregation.reduce(
      (sum, invoice) => sum + Number(invoice.PIGValorTotalAjustado),
      0,
    ),
    2,
  );
  const outstandingAmount = roundTo(
    invoicesForAggregation.reduce((sum, invoice) => {
      const balance = Number(invoice.PIGSaldo);
      return sum + (balance > 0 ? balance : 0);
    }, 0),
    2,
  );
  const paidAmount = roundTo(Math.max(totalPayable - outstandingAmount, 0), 2);

  const statusStats = invoicesForAggregation.reduce(
    (acc, invoice) => {
      const status = derivePayableStatus(
        invoice,
        Number(invoice.PIGSaldo),
        now,
      );
      acc[status] += 1;
      return acc;
    },
    { paid: 0, pending: 0, overdue: 0 },
  );

  const methodAccumulator = new Map<PayablesPaymentMethod, number>();
  const monthlyMap = new Map<string, { billed: number; paid: number }>();

  for (const invoice of invoicesForAggregation) {
    const month = toMonthLabel(invoice.PIGFechaCreado);
    const monthValue = monthlyMap.get(month) ?? { billed: 0, paid: 0 };
    monthValue.billed += Number(invoice.PIGValorTotalAjustado);

    for (const payment of invoice.movCXP) {
      const uiMethod = cxpPaymentToUi[payment.MCPTipoPago];
      if (uiMethod) {
        methodAccumulator.set(
          uiMethod,
          (methodAccumulator.get(uiMethod) ?? 0) + Number(payment.MCPValor),
        );
      }
      const paidMonth = toMonthLabel(payment.MCPFecha);
      const paidMonthValue = monthlyMap.get(paidMonth) ?? {
        billed: 0,
        paid: 0,
      };
      paidMonthValue.paid += Number(payment.MCPValor);
      monthlyMap.set(paidMonth, paidMonthValue);
    }

    monthlyMap.set(month, monthValue);
  }

  const monthlyData = sortMonthKeys(Array.from(monthlyMap.keys())).map(
    (month) => ({
      month,
      billed: roundTo(monthlyMap.get(month)?.billed ?? 0, 2),
      paid: roundTo(monthlyMap.get(month)?.paid ?? 0, 2),
    }),
  );

  const methodData = Array.from(methodAccumulator.entries()).map(
    ([method, amount]) => ({
      method,
      amount: roundTo(amount, 2),
    }),
  );

  const suppliers = Array.from(
    new Set(
      invoicesForAggregation.map(
        (invoice) => invoice.mproved.MPDescripcion || "Unknown supplier",
      ),
    ),
  ).sort((a, b) => a.localeCompare(b));

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  return {
    rows,
    pagination: {
      page,
      pageSize,
      totalItems,
      totalPages,
    },
    kpis: {
      totalInvoices: totalItems,
      totalPayable,
      paidAmount,
      outstandingAmount,
    },
    statusStats,
    methodData,
    monthlyData,
    filterOptions: {
      suppliers,
    },
  };
};
