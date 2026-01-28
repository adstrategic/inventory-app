"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProveedores } from "./hooks/useSuppliers";
import { useSupplierModal } from "./hooks/useSupplierModal";
import { SupplierTable } from "./supplier-table";
import { SupplierFilters } from "./supplier-filter";
import { SupplierActions } from "./supplier-actions";
import { ErrorBoundary } from "../error-boundary";
import { EntityDeleteModal } from "../shared/entity-delete-modal";
import { SupplierFormModal } from "./forms/SupplierFormModal";
import { useDebouncedTableParams } from "@/hooks/useDebouncedTableParams";
import { useTabState } from "@/hooks/useTabState";

export function ProveedoresContent() {
  const { currentPage, setPage, debouncedSearch, searchTerm, setSearch } =
    useDebouncedTableParams();

  const { selectedTab, setTab } = useTabState({
    defaultValue: "todos",
    resetPaginationOnChange: true,
  });

  // Supplier modal hook - handles all modal logic
  const supplierModal = useSupplierModal();

  // Query para obtener proveedores - usa el término debounced
  const { data, isLoading, error, isFetching } = useProveedores({
    page: currentPage,
    search: debouncedSearch || undefined,
  });

  if (error) {
    return <ErrorBoundary error={error} entityName="Suppliers" />;
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Suppliers</h1>
          <p className="text-sm text-muted-foreground">
            Manage your fruit and service suppliers
          </p>
        </div>

        <SupplierActions onOpenCreateModal={supplierModal.openCreate} />
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <SupplierFilters searchTerm={searchTerm} onSearchChange={setSearch} />
        </CardHeader>

        <CardContent className="p-0">
          <Tabs defaultValue="todos" className="w-full" onValueChange={setTab}>
            <div className="border-b px-4">
              <TabsList className="bg-transparent">
                <TabsTrigger
                  value="todos"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-600 data-[state=active]:shadow-none rounded-none"
                >
                  All
                </TabsTrigger>
                {/* Futuras pestañas para filtros por estado */}
              </TabsList>
            </div>

            <TabsContent value="todos" className="p-0">
              <SupplierTable
                proveedores={data?.data || []}
                isLoading={isLoading}
                onDelete={supplierModal.openDeleteModal}
                onEdit={supplierModal.openEdit}
                currentPage={currentPage}
                totalPages={data?.pagination.totalPages || 1}
                totalItems={data?.pagination.totalItems || 0}
                onPageChange={setPage}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Supplier Form Modal - handles both create and edit */}
      <SupplierFormModal
        isOpen={supplierModal.isOpen}
        onClose={supplierModal.close}
        mode={supplierModal.mode}
        initialData={supplierModal.proveedor}
        onSubmit={supplierModal.handleSubmit}
        isLoading={supplierModal.isLoading}
        isLoadingSupplier={supplierModal.isLoadingSupplier}
        supplierError={supplierModal.supplierError}
      />

      {/* Delete Confirmation Modal */}
      <EntityDeleteModal
        isOpen={supplierModal.isDeleteModalOpen}
        onClose={supplierModal.closeDeleteModal}
        onConfirm={supplierModal.handleDeleteWithConfirmation}
        entity="supplier"
        entityName={supplierModal.proveedorAEliminar?.descripcion || ""}
        isDeleting={supplierModal.isDeleting}
      />
    </div>
  );
}
