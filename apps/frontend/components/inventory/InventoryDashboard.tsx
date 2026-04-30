"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  FilterState,
  KPIMetric,
  InventoryItem,
  InventoryFilterOptions,
} from "./types";
import { KPICard } from "./KPICard";
import { FilterBar } from "./FilterBar";
import { OriginDonut } from "./OriginDonut";
import { RotationChart } from "./RotationChart";
import { InventoryTable } from "./InventoryTable";
import { SummaryBar } from "./SummaryBar";
import { inventoryDashboardApi } from "@/lib/api/inventory-dashboard";

import { Skeleton } from "@/components/ui/skeleton";
import { 
  Package, 
  TrendingUp, 
  Clock, 
  Download, 
  RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";

const initialFilters: FilterState = {
  dateRange: "6m",
  country: "All",
  product: "All",
  group: "All",
  isDetailedView: false
};

export default function InventoryDashboard() {
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [data, setData] = useState<InventoryItem[]>([]);
  const [filterOptions, setFilterOptions] = useState<InventoryFilterOptions>({
    countries: [],
    products: [],
    groups: [],
  });
  const [kpiState, setKpiState] = useState({
    stockUnits: 0,
    totalValueUsd: 0,
    avgCostUsd: 0,
    globalDio: 0,
    deltas: {
      stockUnits: 0,
      totalValueUsd: 0,
      avgCostUsd: 0,
      globalDio: 0,
    },
  });

  // Load data from backend with active filters
  useEffect(() => {
    let alive = true;
    setLoading(true);
    inventoryDashboardApi
      .getDashboard({
        dateRange: filters.dateRange,
        country: filters.country,
        product: filters.product,
        group: filters.group,
      })
      .then((response) => {
        if (!alive) return;
        setData(response.rows);
        setKpiState(response.kpis);
        setFilterOptions(response.filterOptions);
      })
      .catch(() => {
        if (!alive) return;
        setData([]);
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [filters.dateRange, filters.country, filters.product, filters.group]);

  // Keep current selected filters valid when backend options change
  useEffect(() => {
    if (loading) return;
    setFilters((prev) => {
      const next = { ...prev };
      if (prev.country !== "All" && !filterOptions.countries.includes(prev.country)) {
        next.country = "All";
      }
      if (prev.product !== "All" && !filterOptions.products.includes(prev.product)) {
        next.product = "All";
      }
      if (prev.group !== "All" && !filterOptions.groups.includes(prev.group)) {
        next.group = "All";
      }
      return next;
    });
  }, [filterOptions, loading]);

  const filteredData = useMemo(() => data, [data]);

  const metrics = useMemo((): KPIMetric[] => {
    const totalUnits = kpiState.stockUnits;
    const totalValue = kpiState.totalValueUsd;
    const globalDio = kpiState.globalDio;
    const selectedUnit =
      filters.product !== "All"
        ? filteredData.find((row) => row.product === filters.product)?.measurementUnit
        : undefined;

    return [
      {
        title: "Stock Units",
        value: totalUnits.toLocaleString(),
        delta: kpiState.deltas.stockUnits,
        unit: selectedUnit,
        tooltip: "Total de unidades en inventario activo (kg). Suma de todos los lotes vigentes.",
        icon: Package,
        iconColor: "text-blue-600",
        cardBg: "bg-[#EBF5F0]"
      },
      {
        title: "Total Value USD",
        value: `$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`,
        delta: kpiState.deltas.totalValueUsd,
        tooltip: "Valor total del inventario en USD. Representa el capital inmovilizado en stock.",
        icon: TrendingUp,
        iconColor: "text-amber-600",
        cardBg: "bg-[#EBF5F0]"
      },
      {
        title: "Global DIO",
        value: globalDio.toFixed(1),
        delta: kpiState.deltas.globalDio,
        unit: "days",
        tooltip: "Days Inventory Outstanding. Días promedio hasta vender el inventario. Meta: <10 días para perecederos.",
        icon: Clock,
        iconColor: "text-purple-600",
        cardBg: "bg-[#EBF5F0]"
      }
    ];
  }, [kpiState, filters.product, filteredData]);

  const resetFilters = () => setFilters(initialFilters);

  return (
    <div className="p-6 bg-[#F8FAFA] font-sans h-full min-h-screen text-[#0A2E1E]">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-medium">Inventory Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Manage and track your products, stock, and rotation</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="hidden sm:flex border-[#D1EDE0] text-[#0A2E1E] hover:bg-[#E8F5EE]">
             <Download size={16} className="mr-2" /> Export
          </Button>
          <Button size="sm" onClick={() => window.location.reload()} className="bg-[#0A2E1E] text-white hover:bg-[#1B5E3C] shadow-sm">
             <RefreshCw size={16} className="mr-2" />
             Reload
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        
        {/* FILTER BAR */}
        <FilterBar 
          filters={filters} 
          setFilters={setFilters} 
          resetFilters={resetFilters}
          options={filterOptions}
        />

        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-xl bg-gray-200/60" />)}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Skeleton className="h-[380px] rounded-xl bg-gray-200/60" />
              <Skeleton className="h-[380px] rounded-xl bg-gray-200/60" />
            </div>
            <Skeleton className="h-[400px] rounded-xl bg-gray-200/60" />
          </div>
        ) : (
          <>
            {/* KPI CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {metrics.map((metric, idx) => (
                <KPICard key={idx} metric={metric} delay={idx * 100} />
              ))}
            </div>

            {/* CHARTS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 xl:col-span-4">
                <OriginDonut 
                  data={filteredData} 
                  onCountryClick={(c) => setFilters({ ...filters, country: c })} 
                />
              </div>
              <div className="lg:col-span-7 xl:col-span-8">
                <RotationChart data={filteredData} />
              </div>
            </div>

            {/* DATA TABLE */}
            <div>
              <h2 className="text-lg font-bold text-[#0A2E1E] mb-3 ml-1">Kardex de Inventario</h2>
              <InventoryTable data={filteredData} isDetailedView={filters.isDetailedView} />
            </div>

            {/* SUMMARY BAR */}
            <SummaryBar data={filteredData} />
          </>
        )}

      </div>
    </div>
  );
}
