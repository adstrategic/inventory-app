import { API_BASE_URL, apiFetch } from "@/lib/api-fetch";
import handleApiResponse from "./handleApiResponse";
import type { InventoryFilterOptions, InventoryItem } from "@/components/inventory/types";

export interface KardexInventoryRow extends InventoryItem {
  invIni: number;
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
  rows: KardexInventoryRow[];
  kardexTableRows: InventoryKardexTableRow[];
  productSummaries: Array<{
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
  filterOptions: InventoryFilterOptions;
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

export interface InventoryDashboardQuery {
  dateRange?: "30d" | "60d" | "90d" | "6m" | "1y" | "Custom";
  country?: string;
  product?: string;
  invcaruniId?: number | null;
  group?: string;
  search?: string;
  productPage?: number;
  productLimit?: number;
  lotPage?: number;
  lotLimit?: number;
  lotSearch?: string;
}

export const inventoryDashboardApi = {
  async getDashboard(
    query: InventoryDashboardQuery,
  ): Promise<InventoryDashboardResponse> {
    const params = new URLSearchParams();
    if (query.dateRange) params.set("dateRange", query.dateRange);
    if (query.country) params.set("country", query.country);
    if (query.product) params.set("product", query.product);
    if (query.invcaruniId != null) params.set("invcaruniId", String(query.invcaruniId));
    if (query.group) params.set("group", query.group);
    if (query.search?.trim()) params.set("search", query.search.trim());
    if (query.productPage) params.set("productPage", String(query.productPage));
    if (query.productLimit) params.set("productLimit", String(query.productLimit));
    if (query.lotPage) params.set("lotPage", String(query.lotPage));
    if (query.lotLimit) params.set("lotLimit", String(query.lotLimit));
    if (query.lotSearch?.trim()) params.set("lotSearch", query.lotSearch.trim());

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dashboard?${params.toString()}`,
      {
        method: "GET",
      },
    );

    return handleApiResponse<InventoryDashboardResponse>(response);
  },
};
