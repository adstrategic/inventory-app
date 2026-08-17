"use client";

import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ErrorBoundary } from "@/components/error-boundary";
import { EntityDeleteModal } from "@/components/shared/entity-delete-modal";
import { useDebouncedTableParams } from "@/hooks/useDebouncedTableParams";
import { useTabState } from "@/hooks/useTabState";
import { usePurchaseOrders } from "../hooks/usePurchaseOrders";
import { usePurchaseOrderModal } from "../hooks/usePurchaseOrderModal";
import { PurchaseOrdersTable } from "./PurchaseOrdersTable";
import { PurchaseOrderFilter } from "./PurchaseOrderFilter";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";

const TABS = ["all", "DRAFT", "ISSUED"] as const;

export function PurchaseOrdersContent() {
  const router = useRouter();

  const { currentPage, setPage, debouncedSearch, searchTerm, setSearch } =
    useDebouncedTableParams();
  const { selectedTab, setTab } = useTabState({
    defaultValue: "all",
    resetPaginationOnChange: true,
  });

  const deleteModal = usePurchaseOrderModal();

  // Lazy loading: only the active tab runs its query.
  const isAllTab = selectedTab === "all";
  const isDraftTab = selectedTab === "DRAFT";
  const isIssuedTab = selectedTab === "ISSUED";

  const {
    data: allData,
    error: allError,
    isFetching: isFetchingAll,
  } = usePurchaseOrders({
    page: currentPage,
    search: debouncedSearch || undefined,
    enabled: isAllTab,
  });

  const {
    data: draftData,
    error: draftError,
    isFetching: isFetchingDraft,
  } = usePurchaseOrders({
    page: currentPage,
    estado: "DRAFT",
    search: debouncedSearch || undefined,
    enabled: isDraftTab,
  });

  const {
    data: issuedData,
    error: issuedError,
    isFetching: isFetchingIssued,
  } = usePurchaseOrders({
    page: currentPage,
    estado: "ISSUED",
    search: debouncedSearch || undefined,
    enabled: isIssuedTab,
  });

  const activeData = isAllTab ? allData : isDraftTab ? draftData : issuedData;
  const activeIsFetching = isAllTab
    ? isFetchingAll
    : isDraftTab
      ? isFetchingDraft
      : isFetchingIssued;
  const activeError = isAllTab
    ? allError
    : isDraftTab
      ? draftError
      : issuedError;

  if (activeError) {
    return <ErrorBoundary error={activeError} entityName="Purchase Orders" />;
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Purchase Orders</h1>
            <p className="text-sm text-muted-foreground">
              Order inventory and services from your suppliers
            </p>
          </div>
          <Button onClick={() => router.push("/purchase-orders/create")}>
            <Plus className="mr-2 h-4 w-4" />
            New Purchase Order
          </Button>
        </div>
        <FeatureTutorialButtons feature="purchaseOrders" />
      </div>

      <Card>
        <CardHeader className="p-4">
          <PurchaseOrderFilter
            searchTerm={searchTerm}
            onSearchChange={setSearch}
          />
        </CardHeader>
        <CardContent className="p-0">
          <Tabs className="w-full" value={selectedTab} onValueChange={setTab}>
            <div className="border-b px-4">
              <TabsList className="bg-transparent">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="DRAFT">Draft</TabsTrigger>
                <TabsTrigger value="ISSUED">Issued</TabsTrigger>
              </TabsList>
            </div>
            {TABS.map((tab) => (
              <TabsContent value={tab} className="p-0" key={tab}>
                <PurchaseOrdersTable
                  purchaseOrders={activeData?.data || []}
                  isLoading={activeIsFetching}
                  currentPage={currentPage}
                  totalPages={activeData?.pagination.totalPages || 1}
                  totalItems={activeData?.pagination.totalItems || 0}
                  onPageChange={setPage}
                  onDelete={deleteModal.openDeleteModal}
                />
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <EntityDeleteModal
        isOpen={deleteModal.isDeleteModalOpen}
        onClose={deleteModal.closeDeleteModal}
        onConfirm={deleteModal.handleDeleteWithConfirmation}
        entity="purchase order"
        entityName={`Purchase Order #${deleteModal.target?.number ?? ""}`}
        isDeleting={deleteModal.isDeleting}
      />
    </div>
  );
}
