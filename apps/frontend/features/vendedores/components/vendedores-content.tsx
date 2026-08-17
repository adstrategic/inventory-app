"use client";

// React
import { useState } from "react";

// Next.js
import { useSearchParams, useRouter, usePathname } from "next/navigation";

// UI Components
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ErrorBoundary } from "@/components/error-boundary";
import { EntityDeleteModal } from "@/components/shared/entity-delete-modal";

// Hooks
import { useVendedores } from "../hooks/useVendedores";
import { useVendedorManager } from "../hooks/useVendedorManager";
import { useVendedorDelete } from "../hooks/useVendedorDelete";

// Components
import { VendedorTable } from "./vendedores-table";
import { VendedorFilters } from "./vendedores-filter";
import { VendedorActions } from "./vendedores-actions";
import { VendedorFormModal } from "../forms/VendedorFormModal";
import { useTabState } from "@/hooks/useTabState";
import { useDebouncedTableParams } from "@/hooks/useDebouncedTableParams";
import { useTableSort } from "@/hooks/useTableSort";
import { VendedorInviteDialog } from "./vendedores-invite-dialog";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";

export function VendedoresContent() {
  const { currentPage, setPage, debouncedSearch, searchTerm, setSearch } =
    useDebouncedTableParams();

  const { sortBy, sortOrder, handleSort } = useTableSort<
    "VNombre" | "VNitCedula" | "VTelefono" | "VCorreo"
  >(undefined, "desc", () => setPage(1));

  const { selectedTab, setTab } = useTabState({
    defaultValue: "todos",
    resetPaginationOnChange: true,
  });

  const [inviteOpen, setInviteOpen] = useState(false);

  // Hook para manejo del Formulario (Create/Edit)
  const vendedorManager = useVendedorManager();

  // Hook para manejo de Eliminación
  const vendedorDelete = useVendedorDelete();

  // Query para obtener vendedores
  const { data, isLoading, error, isFetching } = useVendedores({
    page: currentPage,
    search: debouncedSearch || undefined,
    sortBy,
    sortOrder: sortBy ? sortOrder : undefined,
  });

  // Manejo de errores
  if (error) {
    return <ErrorBoundary error={error} entityName="Vendors" />;
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">Vendors</h1>
            <FeatureTutorialButtons feature="vendors" />
          </div>
          <p className="text-sm text-muted-foreground">
            Manage your vendors and their information
          </p>
        </div>

        <VendedorActions
          onOpenCreateModal={vendedorManager.openCreate}
          onOpenInviteDialog={() => setInviteOpen(true)}
        />
      </div>

      <VendedorInviteDialog open={inviteOpen} onOpenChange={setInviteOpen} />

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <VendedorFilters
            searchTerm={searchTerm}
            onSearchChange={setSearch}
            onFilterChange={(filter) => console.log("Filter:", filter)}
          />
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
              <VendedorTable
                vendedores={data?.data || []}
                isLoading={isLoading}
                onDelete={(id, descripcion) =>
                  vendedorDelete.openDeleteModal(id, descripcion)
                }
                onEdit={(vendedor) =>
                  vendedorManager.openEdit(vendedor.VOrgSecuencia)
                }
                currentPage={currentPage}
                totalPages={data?.pagination.totalPages || 1}
                totalItems={data?.pagination.totalItems || 0}
                onPageChange={setPage}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Vendedor Form Modal */}
      <VendedorFormModal
        isOpen={vendedorManager.isOpen}
        onClose={vendedorManager.close}
        mode={vendedorManager.mode}
        initialData={vendedorManager.vendedor}
        form={vendedorManager.form}
        onSubmit={vendedorManager.onSubmit}
        isLoading={vendedorManager.isMutating}
        isLoadingVendedor={vendedorManager.isLoadingVendedor}
        vendedorError={vendedorManager.vendedorError}
      />

      {/* Delete Confirmation Modal */}
      <EntityDeleteModal
        isOpen={vendedorDelete.isDeleteModalOpen}
        onClose={vendedorDelete.closeDeleteModal}
        onConfirm={vendedorDelete.handleDeleteConfirm}
        entity="vendor"
        entityName={vendedorDelete.vendedorAEliminar?.descripcion || ""}
        isDeleting={vendedorDelete.isDeleting}
      />
    </div>
  );
}
