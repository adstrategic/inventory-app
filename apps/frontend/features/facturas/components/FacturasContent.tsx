"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { FacturasTable } from "./FacturasTable";
import { FacturasFilter } from "./FacturasFilter";
import { FacturasActions } from "./FacturasActions";
import { ErrorBoundary } from "@/components/error-boundary";
import { EntityDeleteModal } from "@/components/shared/entity-delete-modal";
import { FacturasEmitModal } from "./FacturasEmitModal";
import { RemindStatementDialog } from "./RemindStatementDialog";
import { DownloadStatementTestDialog } from "./DownloadStatementTestDialog";
import { useTabState } from "@/hooks/useTabState";
import { useDebouncedTableParams } from "@/hooks/useDebouncedTableParams";
import { useFacturas } from "../hooks/useFacturas";
import { useFacturaModal } from "../hooks/useFacturasModal";
import { useFacturasDateRangeParams } from "../hooks/useFacturasDateRangeParams";
import { EstadoFactura } from "../types/server-types";

export function FacturasContent() {
  const [remindStatementOpen, setRemindStatementOpen] = useState(false);
  const [downloadStatementTestOpen, setDownloadStatementTestOpen] =
    useState(false);
  // URL parameter management hooks
  const { currentPage, setPage, debouncedSearch, searchTerm, setSearch } =
    useDebouncedTableParams();

  const { dateRange, dateFrom, dateTo, setDateRange } =
    useFacturasDateRangeParams();

  const { selectedTab, setTab } = useTabState({
    defaultValue: "all",
    resetPaginationOnChange: true,
  });

  // Dispatch order modal hook - handles delete and emit logic
  const facturaModal = useFacturaModal();

  // Lazy loading: Only execute query for the active tab
  // When switching tabs, the new query runs and previous data stays in cache
  const isAllTab = selectedTab === "all";
  const isActiveTab = selectedTab === "active";
  const isPaidTab = selectedTab === "paid";
  const isOverdueTab = selectedTab === "overdue";
  const isAnulatedTab = selectedTab === "anulated";

  const {
    data: allData,
    error: allError,
    isFetching: isFetchingAll,
  } = useFacturas({
    page: currentPage,
    search: debouncedSearch || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    enabled: isAllTab, // Only fetch when this tab is active
  });

  const {
    data: activeInvoiceData,
    error: activeInvoiceError,
    isFetching: isFetchingActiveInvoice,
  } = useFacturas({
    page: currentPage,
    estado: EstadoFactura.ACTIVE,
    search: debouncedSearch || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    enabled: isActiveTab, // Only fetch when this tab is active
  });

  const {
    data: paidInvoiceData,
    error: paidInvoiceError,
    isFetching: isFetchingPaidInvoice,
  } = useFacturas({
    page: currentPage,
    estado: EstadoFactura.PAID,
    search: debouncedSearch || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    enabled: isPaidTab, // Only fetch when this tab is active
  });

  const {
    data: overdueInvoiceData,
    error: overdueInvoiceError,
    isFetching: isFetchingOverdueInvoice,
  } = useFacturas({
    page: currentPage,
    estado: EstadoFactura.OVERDUE,
    search: debouncedSearch || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    enabled: isOverdueTab, // Only fetch when this tab is active
  });

  const {
    data: anulatedInvoiceData,
    error: anulatedInvoiceError,
    isFetching: isFetchingAnulatedInvoice,
  } = useFacturas({
    page: currentPage,
    estado: EstadoFactura.ANULATED,
    search: debouncedSearch || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    enabled: isAnulatedTab, // Only fetch when this tab is active
  });

  // Select active tab data
  const activeData = isAllTab
    ? allData
    : isActiveTab
      ? activeInvoiceData
      : isPaidTab
        ? paidInvoiceData
        : isOverdueTab
          ? overdueInvoiceData
          : anulatedInvoiceData;

  const activeIsFetching = isAllTab
    ? isFetchingAll
    : isActiveTab
      ? isFetchingActiveInvoice
      : isPaidTab
        ? isFetchingPaidInvoice
        : isOverdueTab
          ? isFetchingOverdueInvoice
          : isFetchingAnulatedInvoice;

  const activeError = isAllTab
    ? allError
    : isActiveTab
      ? activeInvoiceError
      : isPaidTab
        ? paidInvoiceError
        : isOverdueTab
          ? overdueInvoiceError
          : anulatedInvoiceError;

  // Error handling
  if (activeError) {
    return <ErrorBoundary error={activeError} entityName="Invoices " />;
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Invoices</h1>
          <p className="text-sm text-muted-foreground">Manage invoices</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setRemindStatementOpen(true)}
          >
            Remind statement
          </Button>
          {/* TODO(test): remove Download statement (test) before shipping */}
          <Button
            type="button"
            variant="outline"
            onClick={() => setDownloadStatementTestOpen(true)}
          >
            Download statement (test)
          </Button>
        </div>
      </div>

      <RemindStatementDialog
        open={remindStatementOpen}
        onOpenChange={setRemindStatementOpen}
      />

      <DownloadStatementTestDialog
        open={downloadStatementTestOpen}
        onOpenChange={setDownloadStatementTestOpen}
      />

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <FacturasFilter
            searchTerm={searchTerm}
            onSearchChange={setSearch}
            dateRange={dateRange}
            onDateRangeChange={(from, to) => setDateRange(from, to)}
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
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none"
                >
                  Paid
                </TabsTrigger>
                <TabsTrigger
                  value="overdue"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none"
                >
                  Overdue
                </TabsTrigger>
                <TabsTrigger
                  value="anulated"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none"
                >
                  Anulated
                </TabsTrigger>
              </TabsList>
            </div>

            {["all", "active", "paid", "overdue", "anulated"].map((status) => (
              <TabsContent value={status} className="p-0" key={status}>
                {/* TODO(test): remove showTestInvoicePdfDownload before shipping */}
                <FacturasTable
                  facturas={activeData?.data || []}
                  isLoading={activeIsFetching}
                  onDelete={facturaModal.openDeleteModal}
                  showTestInvoicePdfDownload
                  currentPage={currentPage}
                  totalPages={activeData?.pagination.totalPages || 1}
                  totalItems={activeData?.pagination.totalItems || 0}
                  onPageChange={setPage}
                />
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* Delete Confirmation Modal */}
      <EntityDeleteModal
        isOpen={facturaModal.isDeleteModalOpen}
        onClose={facturaModal.closeDeleteModal}
        onConfirm={facturaModal.handleDeleteWithConfirmation}
        entity="factura"
        entityName={`Factura #${facturaModal.facturaAEliminar?.number}`}
        isDeleting={facturaModal.isDeleting}
      />

      {/* Emit Confirmation Modal */}
      {/* <FacturasEmitModal
        isOpen={facturaModal.isEmitModalOpen}
        onClose={facturaModal.closeEmitModal}
        onConfirm={facturaModal.handleEmitWithConfirmation}
        dispatchOrder={facturaModal.dispatchOrderAEmitir}
        isEmitting={facturaModal.isEmitting}
      /> */}
    </div>
  );
}
