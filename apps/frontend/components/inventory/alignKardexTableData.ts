import type { InventoryDashboardResponse } from "@/lib/api/inventory-dashboard";
import type { InventoryKardexSummaryRow } from "./types";

export function alignKardexTableData(response: InventoryDashboardResponse): {
  rows: InventoryKardexSummaryRow[];
} {
  const rows: InventoryKardexSummaryRow[] = (
    response.kardexTableRows ?? []
  ).map((row) => ({
    id: row.id,
    code: row.code,
    product: row.product,
    group: row.group,
    unit: row.unit,
    invEnd: row.invEnd,
    avgCost: row.avgCost,
    lastCost: row.lastCost,
    totalValueAvgCost: row.totalValueAvgCost,
    totalValueLastCost: row.totalValueLastCost,
    minStock: row.minStock,
  }));

  return { rows };
}

/** Global $Inputs total from API KPIs (all products, not current page). */
export function computeTotalInputsUsd(
  response: InventoryDashboardResponse,
): number {
  return response.kpis.totalValueAtEntryCostUsd ?? 0;
}
