import type { InventoryDashboardResponse } from "@/lib/api/inventory-dashboard";
import type { InventoryKardexSummaryRow } from "./types";

/** Align table rows with Kardex $Inputs (per-product inputsUSD), not legacy totalValueEntryCost. */
export function alignKardexTableData(response: InventoryDashboardResponse): {
  rows: InventoryKardexSummaryRow[];
  totalInputsUsd: number;
} {
  const summaryById = new Map(
    (response.productSummaries ?? []).map((p) => [p.id, p]),
  );

  const rows: InventoryKardexSummaryRow[] = (
    response.kardexTableRows ?? []
  ).map((row) => {
    const summary = summaryById.get(row.id);
    const inputsUSD =
      summary?.inputsUSD ?? row.inputsUSD ?? row.totalValueEntryCost;
    const inputs = summary?.inputs ?? 0;
    return {
      id: row.id,
      code: row.code,
      product: row.product,
      group: row.group,
      unit: row.unit,
      invEnd: row.invEnd,
      entryUnitCost:
        summary?.entryUnitCost ??
        (inputs > 0 ? inputsUSD / inputs : row.entryUnitCost),
      avgCost: row.avgCost,
      totalValueEntryCost: inputsUSD,
      stockValue: row.stockValue,
      minStock: row.minStock,
    };
  });

  const totalInputsUsd = rows.reduce(
    (acc, row) => acc + row.totalValueEntryCost,
    0,
  );

  return { rows, totalInputsUsd };
}

/** Global $Inputs total from API KPIs (all products, not current page). */
export function computeTotalInputsUsd(
  response: InventoryDashboardResponse,
): number {
  return response.kpis.totalValueAtEntryCostUsd ?? 0;
}
