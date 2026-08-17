"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDispatchOrders } from "../hooks/useDispatchOrders";
import { useDispatchOrderModal } from "../hooks/useDispatchOrderModal";
import { DispatchOrdersTable } from "./DispatchOrdersTable";
import { DispatchOrderFilter } from "./DispatchOrderFilter";
import { DispatchOrderActions } from "./DispatchOrderActions";
import { ErrorBoundary } from "@/components/error-boundary";
import { EntityDeleteModal } from "@/components/shared/entity-delete-modal";
import { DispatchOrderEmitModal } from "./DispatchOrderEmitModal";
import { useTabState } from "@/hooks/useTabState";
import { useDebouncedTableParams } from "@/hooks/useDebouncedTableParams";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";

export function DispatchOrdersContent() {
  // URL parameter management hooks
  const { currentPage, setPage, debouncedSearch, searchTerm, setSearch } =
    useDebouncedTableParams();

  const { selectedTab, setTab } = useTabState({
    defaultValue: "all",
    resetPaginationOnChange: true,
  });

  // Dispatch order modal hook - handles delete and emit logic
  const dispatchOrderModal = useDispatchOrderModal();

  // Lazy loading: Only execute query for the active tab
  // When switching tabs, the new query runs and previous data stays in cache
  const isAllTab = selectedTab === "all";
  const isUnissuedTab = selectedTab === "unissued";
  const isIssuedTab = selectedTab === "issued";
  const isDispatchedTab = selectedTab === "dispatched";

  const {
    data: allData,
    error: allError,
    isFetching: isFetchingAll,
  } = useDispatchOrders({
    page: currentPage,
    search: debouncedSearch || undefined,
    enabled: isAllTab, // Only fetch when this tab is active
  });

  const {
    data: unissuedData,
    error: unissuedError,
    isFetching: isFetchingUnissued,
  } = useDispatchOrders({
    page: currentPage,
    estado: "DRAFT",
    search: debouncedSearch || undefined,
    enabled: isUnissuedTab, // Only fetch when this tab is active
  });

  const {
    data: issuedData,
    error: issuedError,
    isFetching: isFetchingIssued,
  } = useDispatchOrders({
    page: currentPage,
    estado: "EMITTED",
    search: debouncedSearch || undefined,
    enabled: isIssuedTab, // Only fetch when this tab is active
  });

  const {
    data: dispatchedData,
    error: dispatchedError,
    isFetching: isFetchingDispatched,
  } = useDispatchOrders({
    page: currentPage,
    estado: "DISPATCHED",
    search: debouncedSearch || undefined,
    enabled: isDispatchedTab, // Only fetch when this tab is active
  });

  // Select active tab data
  const activeData = isAllTab
    ? allData
    : isUnissuedTab
      ? unissuedData
      : isIssuedTab
        ? issuedData
        : dispatchedData;

  const activeIsFetching = isAllTab
    ? isFetchingAll
    : isUnissuedTab
      ? isFetchingUnissued
      : isIssuedTab
        ? isFetchingIssued
        : isFetchingDispatched;

  const activeError = isAllTab
    ? allError
    : isUnissuedTab
      ? unissuedError
      : isIssuedTab
        ? issuedError
        : dispatchedError;

  // Error handling
  if (activeError) {
    return <ErrorBoundary error={activeError} entityName="Dispatch Orders" />;
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Dispatch Orders</h1>
            <p className="text-sm text-muted-foreground">
              Manage dispatch orders
            </p>
          </div>
          <DispatchOrderActions />
        </div>
        <FeatureTutorialButtons feature="dispatchOrders" />
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <DispatchOrderFilter
            searchTerm={searchTerm}
            onSearchChange={setSearch}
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
                  value="unissued"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-yellow-500 data-[state=active]:shadow-none rounded-none"
                >
                  Unissued
                </TabsTrigger>
                <TabsTrigger
                  value="issued"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-600 data-[state=active]:shadow-none rounded-none"
                >
                  Issued
                </TabsTrigger>
                <TabsTrigger
                  value="dispatched"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none"
                >
                  Dispatched
                </TabsTrigger>
              </TabsList>
            </div>
            {["all", "unissued", "issued", "dispatched"].map((tab) => (
              <TabsContent value={tab} className="p-0" key={tab}>
                {/* TODO(test): remove showTestPdfDownload before shipping */}
                <DispatchOrdersTable
                  dispatchOrders={activeData?.data || []}
                  isLoading={activeIsFetching}
                  currentPage={currentPage}
                  totalPages={activeData?.pagination.totalPages || 1}
                  totalItems={activeData?.pagination.totalItems || 0}
                  onPageChange={setPage}
                  onDelete={dispatchOrderModal.openDeleteModal}
                />
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* Delete Confirmation Modal */}
      <EntityDeleteModal
        isOpen={dispatchOrderModal.isDeleteModalOpen}
        onClose={dispatchOrderModal.closeDeleteModal}
        onConfirm={dispatchOrderModal.handleDeleteWithConfirmation}
        entity="dispatch order"
        entityName={`Dispatch Order #${dispatchOrderModal.dispatchOrderAEliminar?.number}`}
        isDeleting={dispatchOrderModal.isDeleting}
      />

      {/* Emit Confirmation Modal */}
      <DispatchOrderEmitModal
        isOpen={dispatchOrderModal.isEmitModalOpen}
        onClose={dispatchOrderModal.closeEmitModal}
        onConfirm={dispatchOrderModal.handleEmitWithConfirmation}
        dispatchOrder={dispatchOrderModal.dispatchOrderAEmitir}
        isEmitting={dispatchOrderModal.isEmitting}
      />
    </div>
  );
}
