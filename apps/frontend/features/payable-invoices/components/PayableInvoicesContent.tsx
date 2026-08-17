"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ErrorBoundary } from "@/components/error-boundary";
import { useDebouncedTableParams } from "@/hooks/useDebouncedTableParams";
import { useDateRangeParams } from "@/hooks/useDateRangeParams";
import { useTabState } from "@/hooks/useTabState";
import { useTableSort } from "@/hooks/useTableSort";
import type { Proveedor } from "@/lib/api/proveedores";
import { usePayableInvoices } from "../hooks/usePayableInvoices";
import type { PayableInvoiceSortKey } from "../services/payable-invoice-api";
import { PayableInvoicesTable } from "./PayableInvoicesTable";
import { PayableInvoiceFilter } from "./PayableInvoiceFilter";
import { PayableInvoiceActions } from "./PayableInvoiceActions";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";

const TABS = ["all", "active", "paid", "voided"] as const;

export function PayableInvoicesContent() {
  // URL parameter management hooks
  const { currentPage, setPage, debouncedSearch, searchTerm, setSearch } =
    useDebouncedTableParams();

  const { dateRange, dateFrom, dateTo, setDateRange } = useDateRangeParams();

  const { sortBy, sortOrder, handleSort } = useTableSort<PayableInvoiceSortKey>(
    "PIGFechaCreado",
    "desc",
    () => setPage(1),
  );

  const { selectedTab, setTab } = useTabState({
    defaultValue: "all",
    resetPaginationOnChange: true,
  });

  // Supplier filter is a full entity (the combobox needs its description), so
  // it lives in local state rather than the URL.
  const [supplier, setSupplier] = useState<Proveedor | null>(null);

  const sharedParams = {
    page: currentPage,
    search: debouncedSearch || undefined,
    proveedorId: supplier?.MPId,
    dateFrom: dateFrom,
    dateTo: dateTo,
    sortBy,
    sortOrder,
  };

  // Lazy loading: Only execute query for the active tab
  // When switching tabs, the new query runs and previous data stays in cache
  const isAllTab = selectedTab === "all";
  const isActiveTab = selectedTab === "active";
  const isPaidTab = selectedTab === "paid";
  const isVoidedTab = selectedTab === "voided";

  const {
    data: allData,
    error: allError,
    isFetching: isFetchingAll,
  } = usePayableInvoices({ ...sharedParams, enabled: isAllTab });

  const {
    data: activeData,
    error: activeError,
    isFetching: isFetchingActive,
  } = usePayableInvoices({
    ...sharedParams,
    estado: "ACTIVE",
    enabled: isActiveTab,
  });

  const {
    data: paidData,
    error: paidError,
    isFetching: isFetchingPaid,
  } = usePayableInvoices({
    ...sharedParams,
    estado: "PAID",
    enabled: isPaidTab,
  });

  const {
    data: voidedData,
    error: voidedError,
    isFetching: isFetchingVoided,
  } = usePayableInvoices({
    ...sharedParams,
    estado: "VOIDED",
    enabled: isVoidedTab,
  });

  // Select active tab data
  const tabData = isAllTab
    ? allData
    : isActiveTab
      ? activeData
      : isPaidTab
        ? paidData
        : voidedData;

  const tabIsFetching = isAllTab
    ? isFetchingAll
    : isActiveTab
      ? isFetchingActive
      : isPaidTab
        ? isFetchingPaid
        : isFetchingVoided;

  const tabError = isAllTab
    ? allError
    : isActiveTab
      ? activeError
      : isPaidTab
        ? paidError
        : voidedError;

  // Error handling
  if (tabError) {
    return <ErrorBoundary error={tabError} entityName="Payable Invoices" />;
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">Accounts Payable</h1>
            <FeatureTutorialButtons feature="payableInvoice" />
          </div>
          <p className="text-sm text-muted-foreground">
            Supplier invoices you need to pay, registered against purchase
            orders
          </p>
        </div>

        <PayableInvoiceActions />
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <PayableInvoiceFilter
            searchTerm={searchTerm}
            onSearchChange={setSearch}
            dateRange={dateRange}
            onDateRangeChange={(from, to) => setDateRange(from, to)}
            supplier={supplier}
            onSupplierChange={(next) => {
              setSupplier(next);
              setPage(1);
            }}
          />
        </CardHeader>

        <CardContent className="p-0">
          <Tabs className="w-full" value={selectedTab} onValueChange={setTab}>
            <div className="border-b px-4">
              <TabsList className="bg-transparent">
                <TabsTrigger
                  value="all"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-600 data-[state=active]:shadow-none rounded-none"
                >
                  All
                </TabsTrigger>
                <TabsTrigger
                  value="active"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-yellow-500 data-[state=active]:shadow-none rounded-none"
                >
                  Active
                </TabsTrigger>
                <TabsTrigger
                  value="paid"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-600 data-[state=active]:shadow-none rounded-none"
                >
                  Paid
                </TabsTrigger>
                <TabsTrigger
                  value="voided"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-gray-600 data-[state=active]:shadow-none rounded-none"
                >
                  Voided
                </TabsTrigger>
              </TabsList>
            </div>
            {TABS.map((tab) => (
              <TabsContent value={tab} className="p-0" key={tab}>
                <PayableInvoicesTable
                  invoices={tabData?.data || []}
                  isLoading={tabIsFetching}
                  currentPage={currentPage}
                  totalPages={tabData?.pagination.totalPages || 1}
                  totalItems={tabData?.pagination.totalItems || 0}
                  onPageChange={setPage}
                  sortBy={sortBy!}
                  sortOrder={sortOrder}
                  onSort={handleSort}
                />
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
