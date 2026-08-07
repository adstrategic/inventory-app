import type { InventoryDashboardResponse } from "@/lib/api/inventory-dashboard";
import type { MovkarItem } from "@/lib/api/movkar";
import type { KardexLot, KardexProduct, KardexTransaction } from "./kardexTypes";

export const mapDashboardRowsToProducts = (
  dashboard: InventoryDashboardResponse,
): KardexProduct[] => {
  return dashboard.productSummaries.map((summary) => ({
    id: summary.id,
    invcaruniId: summary.invcaruniId,
    group: summary.group,
    code: summary.code,
    name: summary.product,
    unit: summary.unit,
    country: summary.country,
    salesPrice: 0,
    invIni: summary.invIni,
    inputs: summary.inputs,
    inputsUSD: summary.inputsUSD,
    outputs: summary.outputs,
    outputsUSD: summary.outputsUSD,
    adjustmentsUSD: summary.adjustmentsUSD,
    invEnd: summary.invEnd,
    avgCost: Number(summary.avgCost ?? 0),
    lastCost: Number(summary.lastCost ?? 0),
    stockValue: summary.stockValue,
    totalValueLastCost: summary.totalValueLastCost,
    minStock: summary.minStock,
  }));
};

export const mapDashboardRowsToLots = (
  dashboard: InventoryDashboardResponse,
): KardexLot[] =>
  dashboard.rows.map((row) => {
    const rawLot = row.lot ?? "-";
    const [lote, ...docParts] = rawLot.split("-");
    const documento = docParts.join("-") || "-";

    return {
      id: row.id,
      origen: row.countryOfOrigin ?? "-",
      lote: lote || "-",
      documento,
      productId: `${row.code ?? ""}|${row.product ?? ""}`,
      productName: row.product ?? "-",
      invIni: Number(row.invIni ?? 0),
      inputs: Number(row.inputs ?? 0),
      outputs: Number(row.outputs ?? 0),
      invEnd: Number(row.stock ?? 0),
    };
  });

export const mapMovkarToTransactions = (
  movimientos: MovkarItem[],
): KardexTransaction[] =>
  movimientos.map((mov) => {
    return {
      id: String(mov.MVId),
      type: mov.dashboardType === 1 ? 1 : mov.dashboardType === 2 ? 2 : 3,
      transac: mov.tmovkar.TDescripcion,
      typeLabel: mov.dashboardType === 1 ? "Entry" : "Exit",
      lote: String(mov.MVLote),
      documentNumber: mov.MVLoteNroDocumento || mov.dashboardPurchaseOrInvoiceRef || "-",
      date: new Date(mov.MVFecha).toISOString().slice(0, 10),
      productId: `${mov.invcaruni.CKCodigo}|${mov.invcaruni.CKDescripcion}`,
      productDescription: mov.invcaruni.CKDescripcion ?? "-",
      csmSppl: mov.dashboardPartner,
      costPrice: Number(
        mov.dashboardType === 1
          ? (mov.MVCostoUltimo ?? mov.dashboardLastCost ?? 0)
          : (mov.MVCostoSalida ?? mov.dashboardLastCost ?? 0),
      ),
      salePrice: Number(mov.MVCostoPrecio ?? mov.dashboardSalePrice ?? 0),
      quantity: Number(mov.MVCantidad),
      isPendingCostZero: Boolean(mov.MVEsCostoTemporalCero && mov.dashboardType === 1),
    };
  });
