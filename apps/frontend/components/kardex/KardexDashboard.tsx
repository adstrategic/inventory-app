"use client";

import React, { useState, useMemo } from "react";
import {
  KardexFilters,
} from "./kardexTypes";
import { ProductSummaryTable } from "./ProductSummaryTable";
import { LotDetailTable } from "./LotDetailTable";
import { TransactionLogTable } from "./TransactionLogTable";
import {
  useInventoryDashboard,
  useMovkarMovimientos,
} from "./hooks/useKardexDashboard";
import {
  mapDashboardRowsToLots,
  mapDashboardRowsToProducts,
  mapMovkarToTransactions,
} from "./kardexAdapters";

export default function KardexDashboard() {
  const [filters, setFilters] = useState<KardexFilters>({
    product: "All",
    group: "All",
    code: "All",
    transac: "All",
  });

  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null,
  );
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);

  const inventoryQuery = useMemo(
    () => ({
      dateRange: "6m" as const,
      country: "All",
      product: "All",
      group: "All",
      productPage: 1,
      productLimit: 10,
      lotPage: 1,
      lotLimit: 10,
    }),
    [],
  );

  const {
    data: inventoryData,
    isLoading: isLoadingDashboard,
    isError: isDashboardError,
  } = useInventoryDashboard(inventoryQuery);

  const mappedProducts = useMemo(
    () => (inventoryData ? mapDashboardRowsToProducts(inventoryData) : []),
    [inventoryData],
  );

  const mappedLots = useMemo(
    () => (inventoryData ? mapDashboardRowsToLots(inventoryData) : []),
    [inventoryData],
  );

  // STEP 1: Filter Products based on Header Selects
  const filteredProducts = useMemo(() => {
    return mappedProducts.filter((p) => {
      if (filters.product !== "All" && p.name !== filters.product) return false;
      if (filters.group !== "All" && p.group !== filters.group) return false;
      if (filters.code !== "All" && p.code !== filters.code) return false;
      return true;
    });
  }, [filters, mappedProducts]);

  // STEP 2: Selected Product Object
  const activeProduct = useMemo(() => {
    if (!selectedProductId) return null;
    return filteredProducts.find((p) => p.id === selectedProductId) || null;
  }, [selectedProductId, filteredProducts]);

  // STEP 3: Lotes for the selected product
  const activeLots = useMemo(() => {
    if (!activeProduct) return mappedLots;
    return mappedLots.filter((l) => l.productId === activeProduct.id);
  }, [activeProduct, mappedLots]);

  const {
    data: movimientosData,
    isLoading: isLoadingMovimientos,
    isError: isMovimientosError,
  } = useMovkarMovimientos(
    {
      page: 1,
      limit: 10,
    },
    true,
  );

  const activeTransactions = useMemo(() => {
    const baseTransactions = mapMovkarToTransactions(movimientosData?.data ?? []);
    let baseTxs = activeProduct
      ? baseTransactions.filter((t) => t.productId === activeProduct.id)
      : baseTransactions;

    // If a specific lot is selected
    if (selectedLotId) {
      baseTxs = baseTxs.filter(
        (t) => `${t.lote ?? "-"}-${t.documentNumber ?? "-"}` === selectedLotId,
      );
    }

    // Apply "transac" header filter just to be thorough if requested
    if (filters.transac !== "All") {
      baseTxs = baseTxs.filter((t) => t.transac === filters.transac);
    }

    return baseTxs;
  }, [activeProduct, selectedLotId, filters.transac, movimientosData]);

  // Handle Drill-Down Selections
  const handleSelectProduct = (id: string | null) => {
    setSelectedProductId(id);
    setSelectedLotId(null); // reset lot when product changes
  };

  const handleSelectLot = (loteStr: string | null) => {
    setSelectedLotId(loteStr);
  };

  if (isLoadingDashboard) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFA]">
        <p className="text-sm text-gray-500">Loading kardex dashboard...</p>
      </div>
    );
  }

  if (isDashboardError || !inventoryData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFA]">
        <p className="text-sm text-red-600">
          Could not load inventory data for kardex dashboard.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFA] font-sans">
      <main className="flex-1 w-full max-w-[1600px] mx-auto p-6 flex flex-col gap-6">
        <div className="flex flex-col gap-8">
          <ProductSummaryTable
            products={filteredProducts}
            selectedProduct={selectedProductId}
            onSelectProduct={handleSelectProduct}
          />
          <LotDetailTable
            lots={activeLots}
            selectedProductData={activeProduct}
            selectedLot={selectedLotId}
            onSelectLot={handleSelectLot}
          />

          {/* ZONA E: Transaction Log */}
          <TransactionLogTable
            transactions={activeTransactions}
            selectedProduct={selectedProductId}
            selectedLot={selectedLotId}
          />
          {isLoadingMovimientos || isMovimientosError ? (
            <p className="text-xs text-gray-500 px-1">
              {isLoadingMovimientos
                ? "Loading movements..."
                : "Some movement data could not be loaded."}
            </p>
          ) : null}
        </div>
      </main>
    </div>
  );
}
