"use client";

import React, { useState, useMemo, useEffect } from "react";
import { KardexFilters, KardexProduct, type KardexDataFilters } from "./kardexTypes";
import { ProductSummaryTable } from "./ProductSummaryTable";
import { LotDetailTable } from "./LotDetailTable";
import { TransactionLogTable } from "./TransactionLogTable";
import { DashboardFilterBar } from "@/components/shared/DashboardFilterBar";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";
import {
  useInventoryDashboard,
  useMovkarMovimientos,
} from "./hooks/useKardexDashboard";
import {
  mapDashboardRowsToLots,
  mapDashboardRowsToProducts,
  mapMovkarToTransactions,
} from "./kardexAdapters";

const PAGE_LIMIT = 10;

function parseProductId(productId: string): { code: string; name: string } {
  const sep = productId.indexOf("|");
  if (sep === -1) {
    return { code: "", name: productId };
  }
  return {
    code: productId.slice(0, sep),
    name: productId.slice(sep + 1),
  };
}

function productNameFromId(productId: string): string {
  return parseProductId(productId).name;
}

function productFromId(
  id: string,
  invcaruniId: number,
  partial?: Partial<KardexProduct>,
): KardexProduct {
  const { code, name } = parseProductId(id);
  return {
    id,
    invcaruniId,
    code,
    name,
    group: partial?.group ?? "",
    unit: partial?.unit ?? "UN",
    country: partial?.country ?? "",
    salesPrice: partial?.salesPrice ?? 0,
    invIni: partial?.invIni ?? 0,
    inputs: partial?.inputs ?? 0,
    inputsUSD: partial?.inputsUSD ?? 0,
    outputs: partial?.outputs ?? 0,
    outputsUSD: partial?.outputsUSD ?? 0,
    adjustmentsUSD: partial?.adjustmentsUSD ?? 0,
    invEnd: partial?.invEnd ?? 0,
    avgCost: partial?.avgCost ?? 0,
    lastCost: partial?.lastCost ?? 0,
    stockValue: partial?.stockValue ?? 0,
    totalValueLastCost: partial?.totalValueLastCost ?? 0,
    minStock: partial?.minStock ?? 0,
    ...partial,
  };
}

export default function KardexDashboard() {
  const [filters, setFilters] = useState<KardexFilters>({
    product: "All",
    group: "All",
    code: "All",
    transac: "All",
  });

  const [dataFilters, setDataFilters] = useState<KardexDataFilters>({
    product: "All",
    invcaruniId: null,
    group: "All",
    country: "All",
  });

  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null,
  );
  const [selectedInvcaruniId, setSelectedInvcaruniId] = useState<number | null>(
    null,
  );
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);
  const [productPage, setProductPage] = useState(1);
  const [lotPage, setLotPage] = useState(1);
  const [movPage, setMovPage] = useState(1);

  const resetDataFilters = () => {
    setDataFilters({ product: "All", invcaruniId: null, group: "All", country: "All" });
    setProductPage(1);
    setLotPage(1);
    setMovPage(1);
  };
  const [lotSearchInput, setLotSearchInput] = useState("");
  const [lotSearch, setLotSearch] = useState("");
  const [movSearchInput, setMovSearchInput] = useState("");
  const [movSearch, setMovSearch] = useState("");
  const [loadingTable, setLoadingTable] = useState<
    "products" | "lots" | "transactions" | null
  >(null);

  const drillDownProductName = useMemo(
    () => (selectedProductId ? productNameFromId(selectedProductId) : null),
    [selectedProductId],
  );

  const productListFilters = useMemo(
    () => ({
      dateRange: "6m" as const,
      country: dataFilters.country,
      product: dataFilters.product !== "All" ? dataFilters.product : "All",
      invcaruniId: dataFilters.invcaruniId ?? undefined,
      group: dataFilters.group !== "All" ? dataFilters.group : "All",
    }),
    [dataFilters],
  );

  const lotScopedFilters = useMemo(
    () => ({
      ...productListFilters,
      product: drillDownProductName ?? productListFilters.product,
      // Prefer the table-selected product ID over the filter-bar ID so lots
      // are scoped to exactly one product even when names are duplicated.
      invcaruniId: selectedInvcaruniId ?? productListFilters.invcaruniId,
    }),
    [productListFilters, drillDownProductName, selectedInvcaruniId],
  );

  const productInventoryQuery = useMemo(
    () => ({
      ...productListFilters,
      productPage,
      productLimit: PAGE_LIMIT,
      lotPage: 1,
      lotLimit: 1,
    }),
    [productListFilters, productPage],
  );

  const lotInventoryQuery = useMemo(
    () => ({
      ...lotScopedFilters,
      productPage: 1,
      productLimit: 1,
      lotPage,
      lotLimit: PAGE_LIMIT,
      lotSearch: lotSearch || undefined,
    }),
    [lotScopedFilters, lotPage, lotSearch],
  );

  const {
    data: productInventoryData,
    isLoading: isLoadingProducts,
    isFetching: isFetchingProducts,
    isError: isProductsError,
  } = useInventoryDashboard(productInventoryQuery);

  const {
    data: lotInventoryData,
    isLoading: isLoadingLots,
    isFetching: isFetchingLots,
    isError: isLotsError,
  } = useInventoryDashboard(lotInventoryQuery);

  const mappedProducts = useMemo(
    () =>
      productInventoryData
        ? mapDashboardRowsToProducts(productInventoryData)
        : [],
    [productInventoryData],
  );

  const mappedLots = useMemo(
    () =>
      lotInventoryData ? mapDashboardRowsToLots(lotInventoryData) : [],
    [lotInventoryData],
  );

  const filteredProducts = useMemo(() => {
    return mappedProducts.filter((p) => {
      if (filters.code !== "All" && p.code !== filters.code) return false;
      return true;
    });
  }, [filters.code, mappedProducts]);

  const activeProduct = useMemo(() => {
    if (!selectedProductId) return null;

    const fromPage = mappedProducts.find((p) => p.id === selectedProductId);
    if (fromPage) return fromPage;

    const summary = productInventoryData?.productSummaries.find(
      (p) => p.id === selectedProductId,
    );
    if (summary) {
      return mapDashboardRowsToProducts({
        ...productInventoryData!,
        productSummaries: [summary],
      })[0];
    }

    if (selectedInvcaruniId != null) {
      return productFromId(selectedProductId, selectedInvcaruniId);
    }

    return productFromId(selectedProductId, 0);
  }, [
    selectedProductId,
    mappedProducts,
    productInventoryData,
    selectedInvcaruniId,
  ]);

  const selectedLotRow = useMemo(() => {
    if (!selectedLotId) return null;
    return mappedLots.find((l) => l.id === selectedLotId) ?? null;
  }, [selectedLotId, mappedLots]);

  const selectedLotLabel = useMemo(() => {
    if (!selectedLotRow) return null;
    return `${selectedLotRow.lote} (${selectedLotRow.documento}) — ${selectedLotRow.productName}`;
  }, [selectedLotRow]);

  const movkarQuery = useMemo(() => {
    const effectiveInvcaruniId = selectedInvcaruniId ?? dataFilters.invcaruniId;
    return {
      page: movPage,
      limit: PAGE_LIMIT,
      search: movSearch.trim() || undefined,
      group: dataFilters.group !== "All" ? dataFilters.group : undefined,
      country: dataFilters.country !== "All" ? dataFilters.country : undefined,
      ...(selectedLotRow
        ? { kardexLoteId: Number(selectedLotRow.id) }
        : effectiveInvcaruniId != null
          ? { invcaruniId: effectiveInvcaruniId }
          : {}),
    };
  }, [movPage, movSearch, selectedLotRow, selectedInvcaruniId, dataFilters.invcaruniId, dataFilters.group, dataFilters.country]);

  const {
    data: movimientosData,
    isLoading: isLoadingMovimientos,
    isFetching: isFetchingMovimientos,
    isError: isMovimientosError,
  } = useMovkarMovimientos(movkarQuery, true);

  const isInitialDashboardLoad =
    (isLoadingProducts && !productInventoryData) ||
    (isLoadingLots && !lotInventoryData);
  const isInitialMovimientosLoad = isLoadingMovimientos && !movimientosData;

  const activeTransactions = useMemo(() => {
    const baseTransactions = mapMovkarToTransactions(movimientosData?.data ?? []);
    if (filters.transac === "All") return baseTransactions;
    return baseTransactions.filter((t) => t.transac === filters.transac);
  }, [filters.transac, movimientosData]);

  useEffect(() => {
    const timer = setTimeout(() => setLotSearch(lotSearchInput), 300);
    return () => clearTimeout(timer);
  }, [lotSearchInput]);

  useEffect(() => {
    const timer = setTimeout(() => setMovSearch(movSearchInput), 300);
    return () => clearTimeout(timer);
  }, [movSearchInput]);

  useEffect(() => {
    if (!isFetchingProducts) {
      setLoadingTable((current) => (current === "products" ? null : current));
    }
  }, [isFetchingProducts]);

  useEffect(() => {
    if (!isFetchingLots) {
      setLoadingTable((current) => (current === "lots" ? null : current));
    }
  }, [isFetchingLots]);

  useEffect(() => {
    if (!isFetchingMovimientos) {
      setLoadingTable((current) =>
        current === "transactions" ? null : current,
      );
    }
  }, [isFetchingMovimientos]);

  useEffect(() => {
    setProductPage(1);
    setLotPage(1);
    setMovPage(1);
    setLotSearchInput("");
    setLotSearch("");
    setLoadingTable(null);
  }, [filters.product, filters.group, filters.code, dataFilters.product, dataFilters.group, dataFilters.country]);

  useEffect(() => {
    setLotPage(1);
    setMovPage(1);
    setLotSearchInput("");
    setLotSearch("");
  }, [selectedProductId]);

  useEffect(() => {
    setMovPage(1);
  }, [selectedLotId]);

  const handleSelectProduct = (
    id: string | null,
    invcaruniId?: number | null,
  ) => {
    setSelectedProductId(id);
    setSelectedLotId(null);
    if (!id) {
      setSelectedInvcaruniId(null);
      return;
    }
    const fromPage = mappedProducts.find((p) => p.id === id);
    const summary = productInventoryData?.productSummaries.find(
      (p) => p.id === id,
    );
    setSelectedInvcaruniId(
      invcaruniId ??
        fromPage?.invcaruniId ??
        summary?.invcaruniId ??
        null,
    );
  };

  const handleSelectLot = (loteStr: string | null) => {
    setSelectedLotId(loteStr);
  };

  if (isInitialDashboardLoad) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFA]">
        <p className="text-sm text-gray-500">Loading kardex dashboard...</p>
      </div>
    );
  }

  if (
    isProductsError ||
    isLotsError ||
    !productInventoryData ||
    !lotInventoryData
  ) {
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
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-medium text-[#0A2E1E]">Kardex</h1>
          <FeatureTutorialButtons feature="kardex" />
        </div>
        <DashboardFilterBar
          filters={dataFilters}
          onFiltersChange={setDataFilters}
          onReset={resetDataFilters}
        />
        <div className="flex flex-col gap-8">
          <ProductSummaryTable
            products={filteredProducts}
            totals={productInventoryData.productSummariesTotals}
            selectedProduct={selectedProductId}
            onSelectProduct={handleSelectProduct}
            isFetching={loadingTable === "products" && isFetchingProducts}
            serverPagination={{
              page: productInventoryData.pagination.products.page,
              totalPages: productInventoryData.pagination.products.totalPages,
              totalItems: productInventoryData.pagination.products.totalItems,
              onPageChange: (nextPage) => {
                setLoadingTable("products");
                setProductPage(nextPage);
              },
            }}
          />
          <LotDetailTable
            lots={mappedLots}
            selectedProductData={activeProduct}
            selectedLot={selectedLotId}
            onSelectLot={handleSelectLot}
            isFetching={loadingTable === "lots" && isFetchingLots}
            searchQuery={lotSearchInput}
            onSearchChange={(q) => {
              setLotSearchInput(q);
              setLotPage(1);
              setLoadingTable("lots");
            }}
            serverPagination={{
              page: lotInventoryData.pagination.lots.page,
              totalPages: lotInventoryData.pagination.lots.totalPages,
              totalItems: lotInventoryData.pagination.lots.totalItems,
              onPageChange: (nextPage) => {
                setLoadingTable("lots");
                setLotPage(nextPage);
              },
            }}
          />

          <TransactionLogTable
            transactions={activeTransactions}
            selectedProduct={selectedProductId}
            selectedLotLabel={selectedLotLabel}
            searchQuery={movSearchInput}
            onSearchChange={(q: string) => {
              setMovSearchInput(q);
              setMovPage(1);
              setLoadingTable("transactions");
            }}
            isLoading={isInitialMovimientosLoad}
            isFetching={loadingTable === "transactions" && isFetchingMovimientos}
            serverPagination={
              movimientosData
                ? {
                    page: movimientosData.pagination.page,
                    totalPages: movimientosData.pagination.totalPages,
                    totalItems: movimientosData.pagination.totalItems,
                    pageSize: PAGE_LIMIT,
                    onPageChange: (nextPage) => {
                      setLoadingTable("transactions");
                      setMovPage(nextPage);
                    },
                  }
                : undefined
            }
          />
          {isMovimientosError ? (
            <p className="text-xs text-gray-500 px-1">
              Some movement data could not be loaded.
            </p>
          ) : null}
        </div>
      </main>
    </div>
  );
}
