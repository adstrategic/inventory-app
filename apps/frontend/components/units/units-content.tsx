"use client";

import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUnits } from "./hooks/useUnits";
import { useUnitListActions } from "./hooks/useUnitActions";
import { UnitForm } from "./unit-form";
import { UnitTable } from "./unit-table";
import { UnitFilters } from "./unit-filters";
import { UnitActions } from "./unit-actions";
import { ErrorBoundary } from "@/components/error-boundary";
import { EntityDeleteModal } from "../shared/entity-delete-modal";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";

export function UnitsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [selectedTab, setSelectedTab] = useState("todos");
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );

  // Parámetros de paginación
  const currentPage = parseInt(searchParams.get("page") || "1");

  // Hook para acciones de unidades
  const {
    isDialogOpen,
    unidadAEliminar,
    unidadAEditar,
    handleCrearUnidad,
    handleEditarUnidadFromList,
    handleEliminarUnidad,
    openEditModalFromList,
    openCreateModal,
    closeModal,
    isCreating,
    isUpdating,
    isDeleting,
    isDeleteModalOpen,
    openDeleteModal,
    closeDeleteModal,
  } = useUnitListActions();

  // Query para obtener unidades
  const { data, isLoading, error, isFetching } = useUnits({
    search: searchTerm || undefined,
    page: currentPage,
  });

  // Handle page change
  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  // Handle search change with pagination reset
  const handleSearchChange = (newSearchTerm: string) => {
    setSearchTerm(newSearchTerm);
    const params = new URLSearchParams(searchParams);
    if (newSearchTerm) {
      params.set("search", newSearchTerm);
    } else {
      params.delete("search");
    }
    // Reset to first page when searching
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };

  // Filtrar unidades según la búsqueda y la pestaña seleccionada
  const filteredUnidades = data?.data.filter((unidad) => {
    const matchesSearch =
      unidad.UMNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      unidad.UMDescripcion.toLowerCase().includes(searchTerm.toLowerCase());

    if (selectedTab === "todos") return matchesSearch;
    // Futuras implementaciones de filtros por estado
    return matchesSearch;
  });

  // Wrapper para manejar el tipo de retorno de las funciones
  const handleSubmit = async (data: any) => {
    if (unidadAEditar) {
      await handleEditarUnidadFromList(data);
    } else {
      await handleCrearUnidad(data);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">Units</h1>
            <FeatureTutorialButtons feature="measurementUnits" />
          </div>
          <p className="text-sm text-muted-foreground">
            Manage your measurement units and categories
          </p>
        </div>

        <UnitActions onOpenCreateModal={openCreateModal} />
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <UnitFilters
            searchTerm={searchTerm}
            onSearchChange={handleSearchChange}
            onFilterChange={(filter) => console.log("Filter:", filter)}
          />
        </CardHeader>

        <CardContent className="p-0">
          <Tabs
            defaultValue="todos"
            className="w-full"
            onValueChange={setSelectedTab}
          >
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
              <UnitTable
                unidades={filteredUnidades || []}
                isLoading={isLoading}
                onEdit={openEditModalFromList}
                onDelete={openDeleteModal}
                currentPage={currentPage}
                totalPages={data?.pagination.totalPages || 1}
                totalItems={data?.pagination.totalItems || 0}
                onPageChange={handlePageChange}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Form Modal */}
      <UnitForm
        isDialogOpen={isDialogOpen}
        onClose={closeModal}
        unidadAEditar={unidadAEditar}
        onSubmit={handleSubmit}
        isLoading={isCreating || isUpdating}
      />

      {/* Modal de Eliminación */}
      <EntityDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={handleEliminarUnidad}
        entity="unit"
        entityName={unidadAEliminar?.UMDescripcion || ""}
        isDeleting={isDeleting}
      />
    </div>
  );
}
