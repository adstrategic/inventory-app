"use client";

import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTiposMovimiento } from "./hooks/useTmovkar";
import { useMovementTypeListActions } from "./hooks/useMovementTypeActions";
import { MovementTypeForm } from "./movement-type-form";
import { MovementTypeTable } from "./movement-type-table";
import { MovementTypeFilters } from "./movement-type-filters";
import { MovementTypeActions } from "./movement-type-actions";
import { ErrorBoundary } from "@/components/error-boundary";
import { EntityDeleteModal } from "../shared/entity-delete-modal";

export function MovementTypesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [selectedTab, setSelectedTab] = useState("todos");
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );

  // Parámetros de paginación
  const currentPage = parseInt(searchParams.get("page") || "1");

  // Hook para acciones de tipos de movimiento
  const {
    isDialogOpen,
    tipoMovimientoAEliminar,
    tipoMovimientoAEditar,
    handleCrearTipoMovimiento,
    handleEditarTipoMovimientoFromList,
    handleEliminarTipoMovimiento,
    openEditModalFromList,
    openCreateModal,
    closeModal,
    isCreating,
    isUpdating,
    isDeleting,
    isDeleteModalOpen,
    openDeleteModal,
    closeDeleteModal,
  } = useMovementTypeListActions();

  // Query para obtener tipos de movimiento
  const { data, isLoading, error, isFetching } = useTiposMovimiento({
    search: searchTerm || undefined,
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

  // Filtrar tipos de movimiento según la búsqueda y la pestaña seleccionada
  const filteredTiposMovimiento = data?.data.filter((tipoMovimiento) => {
    const matchesSearch =
      tipoMovimiento.TDescripcion.toLowerCase().includes(
        searchTerm.toLowerCase()
      ) ||
      tipoMovimiento.TAbreviatura.toLowerCase().includes(
        searchTerm.toLowerCase()
      ) ||
      tipoMovimiento.TOrgSecuencia.toString().includes(searchTerm);

    if (selectedTab === "todos") return matchesSearch;
    // Futuras implementaciones de filtros por estado
    return matchesSearch;
  });

  // Manejo de errores
  if (error) {
    return <ErrorBoundary error={error} />;
  }

  // Wrapper para manejar el tipo de retorno de las funciones
  const handleSubmit = async (data: any) => {
    if (tipoMovimientoAEditar) {
      await handleEditarTipoMovimientoFromList(data);
    } else {
      await handleCrearTipoMovimiento(data);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Movement Types</h1>
          <p className="text-sm text-muted-foreground">
            Manage your inventory movement types and configurations
          </p>
        </div>

        <MovementTypeActions onOpenCreateModal={openCreateModal} />
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <MovementTypeFilters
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
              <MovementTypeTable
                tiposMovimiento={filteredTiposMovimiento || []}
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
      <MovementTypeForm
        isDialogOpen={isDialogOpen}
        onClose={closeModal}
        tipoMovimientoAEditar={tipoMovimientoAEditar}
        onSubmit={handleSubmit}
        isLoading={isCreating || isUpdating}
      />

      {/* Modal de Eliminación */}
      <EntityDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={handleEliminarTipoMovimiento}
        entity="movement type"
        entityName={tipoMovimientoAEliminar?.TDescripcion || ""}
        isDeleting={isDeleting}
      />
    </div>
  );
}
