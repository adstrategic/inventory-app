"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAlmacenes } from "../hooks/useAlmacenes";
import { useAlmacenManager } from "../hooks/useAlmacenManager";
import { useAlmacenDelete } from "../hooks/useAlmacenDelete";
import { AlmacenTable } from "./AlmacenTable";
import { AlmacenFilters } from "./AlmacenFilter";
import { AlmacenActions } from "./AlmacenAction";
import { ErrorBoundary } from "@/components/error-boundary";
import { EntityDeleteModal } from "@/components/shared/entity-delete-modal";
import { AlmacenFormModal } from "../forms/AlmacenFormModal";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";
import { useDebouncedTableParams } from "@/hooks/useDebouncedTableParams";
import { useTabState } from "@/hooks/useTabState";

export function AlmacenContent() {
  const { currentPage, setPage, debouncedSearch, searchTerm, setSearch } =
    useDebouncedTableParams();

  const { selectedTab, setTab } = useTabState({
    defaultValue: "todos",
    resetPaginationOnChange: true,
  });

  // Hook para manejo del Formulario (Create/Edit)
  const almacenManager = useAlmacenManager();

  // Hook para manejo de Eliminación
  const almacenDelete = useAlmacenDelete();

  // Query para obtener almacenes
  const { data, isLoading, error } = useAlmacenes({
    page: currentPage,
    search: debouncedSearch || undefined,
  });

  if (error) {
    return <ErrorBoundary error={error} entityName="Warehouses" />;
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">Warehouses</h1>
            <FeatureTutorialButtons feature="warehouses" />
          </div>
          <p className="text-sm text-muted-foreground">
            Manage your warehouses and storage locations
          </p>
        </div>

        <AlmacenActions onOpenCreateModal={almacenManager.openCreate} />
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <AlmacenFilters searchTerm={searchTerm} onSearchChange={setSearch} />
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
              </TabsList>
            </div>

            <TabsContent value="todos" className="p-0">
              <AlmacenTable
                almacenes={data?.data || []}
                isLoading={isLoading}
                onDelete={almacenDelete.openDeleteModal}
                onEdit={almacenManager.openEdit}
                currentPage={currentPage}
                totalPages={data?.pagination.totalPages || 1}
                totalItems={data?.pagination.totalItems || 0}
                onPageChange={setPage}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Almacen Form Modal - handles both create and edit */}
      <AlmacenFormModal
        isOpen={almacenManager.isOpen}
        onClose={almacenManager.close}
        mode={almacenManager.mode}
        initialData={almacenManager.almacen}
        form={almacenManager.form}
        onSubmit={almacenManager.onSubmit}
        isLoading={almacenManager.isMutating}
        isLoadingAlmacen={almacenManager.isLoadingAlmacen}
        almacenError={almacenManager.almacenError}
      />

      {/* Delete Confirmation Modal - Separate logic */}
      <EntityDeleteModal
        isOpen={almacenDelete.isDeleteModalOpen}
        onClose={almacenDelete.closeDeleteModal}
        onConfirm={almacenDelete.handleDeleteConfirm}
        entity="warehouse"
        entityName={almacenDelete.almacenAEliminar?.nombre || ""}
        isDeleting={almacenDelete.isDeleting}
      />
    </div>
  );
}

