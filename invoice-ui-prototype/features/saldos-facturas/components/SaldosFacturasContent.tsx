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
import { EstadoFactura } from "../types/server-types";

export function SaldosFacturasContent() {
  // URL parameter management hooks
  const { currentPage, setPage, debouncedSearch, searchTerm, setSearch } =
    useDebouncedTableParams();

  const { selectedTab, setTab } = useTabState({
    defaultValue: "active",
    resetPaginationOnChange: true,
  });

  // Dispatch order modal hook - handles delete and emit logic
  const facturaModal = useFacturaModal();

  // Lazy loading: Only execute query for the active tab
  // When switching tabs, the new query runs and previous data stays in cache
  const isActiveTab = selectedTab === "active";
  const isPaidTab = selectedTab === "paid";
  const isOverdueTab = selectedTab === "overdue";

  const {
    data: unissuedData,
    error: unissuedError,
    isFetching: isFetchingUnissued,
  } = useSaldosFacturas({
    page: currentPage,
    // estado: EstadoFactura.ACTIVE,
    search: debouncedSearch || undefined,
    enabled: isActiveTab, // Only fetch when this tab is active
  });

  console.log("unissuedData", unissuedData);

  const {
    data: issuedData,
    error: issuedError,
    isFetching: isFetchingIssued,
  } = useSaldosFacturas({
    page: currentPage,
    estado: EstadoFactura.PAID,
    search: debouncedSearch || undefined,
    enabled: isPaidTab, // Only fetch when this tab is active
  });

  const {
    data: dispatchedData,
    error: dispatchedError,
    isFetching: isFetchingDispatched,
  } = useSaldosFacturas({
    page: currentPage,
    estado: EstadoFactura.OVERDUE,
    search: debouncedSearch || undefined,
    enabled: isOverdueTab, // Only fetch when this tab is active
  });

  // Select active tab data
  const activeData = isActiveTab
    ? unissuedData
    : isPaidTab
    ? issuedData
    : dispatchedData;
  const activeIsFetching = isActiveTab
    ? isFetchingUnissued
    : isPaidTab
    ? isFetchingIssued
    : isFetchingDispatched;
  const activeError = isActiveTab
    ? unissuedError
    : isPaidTab
    ? issuedError
    : dispatchedError;

  // Error handling
  if (activeError) {
    return <ErrorBoundary error={activeError} entityName="Dispatch Orders" />;
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Invoices</h1>
          <p className="text-sm text-muted-foreground">Manage invoices</p>
        </div>

        <SaldosFacturasActions />
      </div>

      {/* Main Content */}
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
                  value="anulated"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none"
                >
                  Anulated
                </TabsTrigger>
              </TabsList>
            </div>

            {["active", "paid", "overdue", "anulated"].map((status) => (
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

            {/* <TabsContent value="issued" className="p-0">
              <DispatchOrdersTable
                dispatchOrders={activeData?.data || []}
                isLoading={activeIsFetching}
                onDispatch={() => {
                  // Refetch issued and dispatched tabs
                  window.location.reload();
                }}
                currentPage={currentPage}
                totalPages={activeData?.pagination.totalPages || 1}
                totalItems={activeData?.pagination.totalItems || 0}
                onPageChange={setPage}
              />
            </TabsContent>

            <TabsContent value="dispatched" className="p-0">
              <DispatchOrdersTable
                dispatchOrders={activeData?.data || []}
                isLoading={activeIsFetching}
                currentPage={currentPage}
                totalPages={activeData?.pagination.totalPages || 1}
                totalItems={activeData?.pagination.totalItems || 0}
                onPageChange={setPage}
              />
            </TabsContent> */}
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
