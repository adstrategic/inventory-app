"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  KPIMetric,
  InventoryItem,
  InventoryKardexSummaryRow,
  InventoryKardexTableTotals,
  OriginBreakdownItem,
  InventoryFilterOptions,
} from "./types";
import { KPICard } from "./KPICard";
import { DashboardFilterBar } from "@/components/shared/DashboardFilterBar";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";
import { OriginDonut } from "./OriginDonut";
import { RotationChart } from "./RotationChart";
import { InventoryTable } from "./InventoryTable";
import { inventoryDashboardApi } from "@/lib/api/inventory-dashboard";
import { alignKardexTableData } from "./alignKardexTableData";
import type { KardexDataFilters } from "@/components/kardex/kardexTypes";

import { Skeleton } from "@/components/ui/skeleton";
import {
  Package,
  TrendingUp,
  Clock,
  Download,
  RefreshCw,
  Coins,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const PRODUCT_PAGE_LIMIT = 10;

const initialFilters: KardexDataFilters = {
  country: "All",
  product: "All",
  invcaruniId: null,
  group: "All",
};

const formatUsdKpi = (value: number) =>
  `$${value.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;

const emptyKpiState = {
  stockUnits: 0,
  totalValueAtAvgCostUsd: 0,
  totalValueAtEntryCostUsd: 0,
  globalDio: 0,
  deltas: {
    stockUnits: 0,
    totalValueAtAvgCostUsd: 0,
    totalValueAtEntryCostUsd: 0,
    globalDio: 0,
  },
};

const emptyKardexTableTotals: InventoryKardexTableTotals = {
  invEnd: 0,
  totalValueAvgCost: 0,
  totalValueLastCost: 0,
};

export default function InventoryDashboard() {
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<KardexDataFilters>(initialFilters);
  const [rotationData, setRotationData] = useState<InventoryItem[]>([]);
  const [kardexTableData, setKardexTableData] = useState<
    InventoryKardexSummaryRow[]
  >([]);
  const [originBreakdown, setOriginBreakdown] = useState<OriginBreakdownItem[]>(
    [],
  );
  const [filterOptions, setFilterOptions] = useState<InventoryFilterOptions>({
    countries: [],
    products: [],
    groups: [],
  });
  const [kardexSearch, setKardexSearch] = useState("");
  const [productPage, setProductPage] = useState(1);
  const [productPagination, setProductPagination] = useState({
    page: 1,
    totalPages: 1,
    totalItems: 0,
  });
  const [kpiState, setKpiState] = useState(emptyKpiState);
  const [kardexTableTotals, setKardexTableTotals] =
    useState<InventoryKardexTableTotals>(emptyKardexTableTotals);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    inventoryDashboardApi
      .getDashboard({
        dateRange: "6m",
        country: filters.country,
        product: filters.product,
        invcaruniId: filters.invcaruniId ?? undefined,
        group: filters.group,
        search: kardexSearch,
        productPage,
        productLimit: PRODUCT_PAGE_LIMIT,
        lotPage: 1,
        lotLimit: 10,
      })
      .then((response) => {
        if (!alive) return;
        const { rows: alignedRows } = alignKardexTableData(response);
        setRotationData(response.rows);
        setKardexTableData(alignedRows);
        setOriginBreakdown(response.originBreakdown);
        setProductPagination({
          page: response.pagination.products.page,
          totalPages: response.pagination.products.totalPages,
          totalItems: response.pagination.products.totalItems,
        });
        setKpiState({
          stockUnits: response.kpis.stockUnits,
          totalValueAtAvgCostUsd: response.kpis.totalValueAtAvgCostUsd,
          totalValueAtEntryCostUsd: response.productSummariesTotals.totalValueLastCost,
          globalDio: response.kpis.globalDio,
          deltas: {
            stockUnits: response.kpis.deltas.stockUnits,
            totalValueAtAvgCostUsd: response.kpis.deltas.totalValueAtAvgCostUsd,
            totalValueAtEntryCostUsd:
              response.kpis.deltas.totalValueAtEntryCostUsd,
            globalDio: response.kpis.deltas.globalDio,
          },
        });
        setFilterOptions(response.filterOptions);
        setKardexTableTotals({
          invEnd: response.productSummariesTotals.invEnd,
          totalValueAvgCost: response.productSummariesTotals.stockValue,
          totalValueLastCost:
            response.productSummariesTotals.totalValueLastCost,
        });
      })
      .catch(() => {
        if (!alive) return;
        setRotationData([]);
        setKardexTableData([]);
        setOriginBreakdown([]);
        setKpiState(emptyKpiState);
        setKardexTableTotals(emptyKardexTableTotals);
        setProductPagination({ page: 1, totalPages: 1, totalItems: 0 });
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [
    filters.country,
    filters.product,
    filters.invcaruniId,
    filters.group,
    productPage,
    kardexSearch,
  ]);

  useEffect(() => {
    setProductPage(1);
  }, [filters.country, filters.product, filters.invcaruniId, filters.group]);

  useEffect(() => {
    if (loading) return;
    setFilters((prev) => {
      const next = { ...prev };
      if (
        prev.country !== "All" &&
        !filterOptions.countries.includes(prev.country)
      ) {
        next.country = "All";
      }
      if (
        prev.product !== "All" &&
        !filterOptions.products.includes(prev.product)
      ) {
        next.product = "All";
        next.invcaruniId = null;
      }
      if (prev.group !== "All" && !filterOptions.groups.includes(prev.group)) {
        next.group = "All";
      }
      return next;
    });
  }, [filterOptions, loading]);

  const metrics = useMemo((): KPIMetric[] => {
    const totalUnits = kpiState.stockUnits;
    const globalDio = kpiState.globalDio;
    const selectedUnit =
      filters.product !== "All"
        ? kardexTableData.find((row) => row.product === filters.product)?.unit
        : undefined;

    return [
      {
        title: "Stock Units",
        value: totalUnits.toLocaleString(),
        delta: kpiState.deltas.stockUnits,
        unit: selectedUnit,
        tooltip:
          "Total quantity on hand for your current filters. When one product is selected, the unit shown (e.g. kg) matches that product.",
        icon: Package,
        iconColor: "text-blue-600",
        cardBg: "bg-[#EBF5F0]",
      },
      {
        title: "Total inventory at avg cost",
        value: formatUsdKpi(kpiState.totalValueAtAvgCostUsd),
        delta: kpiState.deltas.totalValueAtAvgCostUsd,
        tooltip:
          "Estimated value of stock on hand using each product's average unit cost, then summed across products.",
        icon: TrendingUp,
        iconColor: "text-amber-600",
        cardBg: "bg-[#EBF5F0]",
      },
      {
        title: "Total inventory at last cost",
        value: formatUsdKpi(kpiState.totalValueAtEntryCostUsd),
        delta: kpiState.deltas.totalValueAtEntryCostUsd,
        tooltip:
          "Inventory valued at last purchase cost — ending stock × last unit cost per product.",
        icon: Coins,
        iconColor: "text-emerald-700",
        cardBg: "bg-[#EBF5F0]",
      },
      {
        title: "Global DIO",
        value: globalDio.toFixed(1),
        delta: kpiState.deltas.globalDio,
        unit: "days",
        tooltip:
          "Days Inventory Outstanding — how many days it would take to sell through current stock at recent outbound volume. Lower means faster turnover; perishables often target under 10 days.",
        icon: Clock,
        iconColor: "text-purple-600",
        cardBg: "bg-[#EBF5F0]",
      },
    ];
  }, [kpiState, filters.product, kardexTableData]);

  const resetFilters = () => {
    setFilters(initialFilters);
    setKardexSearch("");
    setProductPage(1);
  };

  const handleSetFilters = (next: KardexDataFilters) => {
    setFilters(next);
    setProductPage(1);
  };

  const handleKardexSearchChange = (term: string) => {
    setKardexSearch(term);
    setProductPage(1);
  };

  return (
    <div className="px-6 pt-6 pb-12 bg-[#F8FAFA] font-sans text-[#0A2E1E]">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-medium">Inventory Dashboard</h1>
            <FeatureTutorialButtons feature="inventoryDashboard" />
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Manage and track your products, stock, and rotation
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="hidden sm:flex border-[#D1EDE0] text-[#0A2E1E] hover:bg-[#E8F5EE]"
          >
            <Download size={16} className="mr-2" /> Export
          </Button>
          <Button
            size="sm"
            onClick={() => window.location.reload()}
            className="bg-[#0A2E1E] text-white hover:bg-[#1B5E3C] shadow-sm"
          >
            <RefreshCw size={16} className="mr-2" />
            Reload
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        <DashboardFilterBar
          filters={filters}
          onFiltersChange={handleSetFilters}
          onReset={resetFilters}
        />

        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-32 rounded-xl bg-gray-200/60" />
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Skeleton className="h-[380px] rounded-xl bg-gray-200/60" />
              <Skeleton className="h-[380px] rounded-xl bg-gray-200/60" />
            </div>
            <Skeleton className="h-[400px] rounded-xl bg-gray-200/60" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {metrics.map((metric, idx) => (
                <KPICard key={idx} metric={metric} delay={idx * 100} />
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 xl:col-span-4">
                <OriginDonut
                  originBreakdown={originBreakdown}
                  onCountryClick={(c) =>
                    handleSetFilters({ ...filters, country: c })
                  }
                />
              </div>
              <div className="lg:col-span-7 xl:col-span-8">
                <RotationChart data={rotationData} />
              </div>
            </div>

            <div className="pb-6">
              <h2 className="text-lg font-bold text-[#0A2E1E] mb-3 ml-1">
                Kardex de Inventario
              </h2>
              <InventoryTable
                data={kardexTableData}
                footerTotals={kardexTableTotals}
                searchTerm={kardexSearch}
                onSearchTermChange={handleKardexSearchChange}
                serverPagination={{
                  page: productPagination.page,
                  pageSize: PRODUCT_PAGE_LIMIT,
                  totalPages: productPagination.totalPages,
                  totalItems: productPagination.totalItems,
                  onPageChange: setProductPage,
                }}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
