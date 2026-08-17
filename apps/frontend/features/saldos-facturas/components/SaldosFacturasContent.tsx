"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SaldosFacturasTable } from "./SaldosFacturasTable";
import { SaldosFacturasFilter } from "./SaldosFacturasFilter";
import { SaldosFacturasActions } from "./SaldosFacturasActions";
import { ErrorBoundary } from "@/components/error-boundary";
import { EntityDeleteModal } from "@/components/shared/entity-delete-modal";
import { useTabState } from "@/hooks/useTabState";
import { useDebouncedTableParams } from "@/hooks/useDebouncedTableParams";
import { useSaldosFacturas } from "../hooks/useSaldosFacturas";
import { useFacturaModal } from "../hooks/useSaldosFacturasModal";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";
import { EstadoFactura } from "../types/server-types";

export function SaldosFacturasContent() {
  const { currentPage, setPage, debouncedSearch, searchTerm, setSearch } =
    useDebouncedTableParams();

  const { selectedTab, setTab } = useTabState({
    defaultValue: "active",
    resetPaginationOnChange: true,
  });

  const facturaModal = useFacturaModal();

  const isActiveTab = selectedTab === "active";
  const isPaidTab = selectedTab === "paid";
  const isOverdueTab = selectedTab === "overdue";
  const isVoidedTab = selectedTab === "voided";

  const {
    data: unissuedData,
    error: unissuedError,
    isFetching: isFetchingUnissued,
  } = useSaldosFacturas({
    page: currentPage,
    search: debouncedSearch || undefined,
    enabled: isActiveTab,
  });

  const {
    data: issuedData,
    error: issuedError,
    isFetching: isFetchingIssued,
  } = useSaldosFacturas({
    page: currentPage,
    estado: EstadoFactura.PAID,
    search: debouncedSearch || undefined,
    enabled: isPaidTab,
  });

  const {
    data: dispatchedData,
    error: dispatchedError,
    isFetching: isFetchingDispatched,
  } = useSaldosFacturas({
    page: currentPage,
    estado: EstadoFactura.OVERDUE,
    search: debouncedSearch || undefined,
    enabled: isOverdueTab,
  });

  const {
    data: voidedData,
    error: voidedError,
    isFetching: isFetchingVoided,
  } = useSaldosFacturas({
    page: currentPage,
    estado: EstadoFactura.VOIDED,
    search: debouncedSearch || undefined,
    enabled: isVoidedTab,
  });

  const activeData = isActiveTab
    ? unissuedData
    : isPaidTab
      ? issuedData
      : isOverdueTab
        ? dispatchedData
        : voidedData;
  const activeIsFetching = isActiveTab
    ? isFetchingUnissued
    : isPaidTab
      ? isFetchingIssued
      : isOverdueTab
        ? isFetchingDispatched
        : isFetchingVoided;
  const activeError = isActiveTab
    ? unissuedError
    : isPaidTab
      ? issuedError
      : isOverdueTab
        ? dispatchedError
        : voidedError;

  if (activeError) {
    return <ErrorBoundary error={activeError} entityName="Balance Invoices" />;
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">Balance Invoices</h1>
            <FeatureTutorialButtons feature="balanceInvoices" />
          </div>
          <p className="text-sm text-muted-foreground">
            Manage balance invoices
          </p>
        </div>

        <SaldosFacturasActions />
      </div>

      <Card>
        <CardHeader className="p-4">
          <SaldosFacturasFilter
            searchTerm={searchTerm}
            onSearchChange={setSearch}
          />
        </CardHeader>

        <CardContent className="p-0">
          <Tabs className="w-full" value={selectedTab} onValueChange={setTab}>
            <div className="border-b px-4">
              <TabsList className="bg-transparent">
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
                  value="voided"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none"
                >
                  Voided
                </TabsTrigger>
              </TabsList>
            </div>

            {["active", "paid", "overdue", "voided"].map((status) => (
              <TabsContent value={status} className="p-0" key={status}>
                <SaldosFacturasTable
                  facturas={activeData?.data || []}
                  isLoading={activeIsFetching}
                  onDelete={facturaModal.openDeleteModal}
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

      <EntityDeleteModal
        isOpen={facturaModal.isDeleteModalOpen}
        onClose={facturaModal.closeDeleteModal}
        onConfirm={facturaModal.handleDeleteWithConfirmation}
        entity="factura"
        entityName={`Factura #${facturaModal.facturaAEliminar?.number}`}
        isDeleting={facturaModal.isDeleting}
      />
    </div>
  );
}
