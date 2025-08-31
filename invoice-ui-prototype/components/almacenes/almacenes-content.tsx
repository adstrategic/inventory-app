"use client";

import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAlmacenes } from "./hooks/useAlmacenes";
import { useAlmacenListActions } from "./hooks/useAlmacenActions";
import { AlmacenForm } from "./almacen-form";
import { AlmacenTable } from "./almacen-table";
import { AlmacenFilters } from "./almacen-filters";
import { AlmacenActions } from "./almacen-actions";
import { ErrorBoundary } from "@/components/error-boundary";
import { EntityDeleteModal } from "../shared/entity-delete-modal";

export function AlmacenesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [selectedTab, setSelectedTab] = useState("todos");
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );

  // Parámetros de paginación
  const currentPage = parseInt(searchParams.get("page") || "1");

  // Hook para acciones de almacenes
  const {
    isDialogOpen,
    almacenAEliminar,
    almacenAEditar,
    handleCrearAlmacen,
    handleEditarAlmacenFromList,
    handleEliminarAlmacen,
    openEditModalFromList,
    openCreateModal,
    closeModal,
    isCreating,
    isUpdating,
    isDeleting,
    isDeleteModalOpen,
    openDeleteModal,
    closeDeleteModal,
  } = useAlmacenListActions();

  // Query para obtener almacenes
  const { data, isLoading, error, isFetching } = useAlmacenes({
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

  // Filtrar almacenes según la búsqueda y la pestaña seleccionada
  const filteredAlmacenes = data?.data.filter((almacen) => {
    const matchesSearch =
      almacen.ALNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      almacen.ALResponsable.toLowerCase().includes(searchTerm.toLowerCase()) ||
      almacen.ALOrgSecuencia.toString().includes(searchTerm);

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
    if (almacenAEditar) {
      await handleEditarAlmacenFromList(data);
    } else {
      await handleCrearAlmacen(data);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Warehouses</h1>
          <p className="text-sm text-muted-foreground">
            Manage your warehouses and storage locations
          </p>
        </div>

        <AlmacenActions onOpenCreateModal={openCreateModal} />
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <AlmacenFilters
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
              <AlmacenTable
                almacenes={filteredAlmacenes || []}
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
      <AlmacenForm
        isDialogOpen={isDialogOpen}
        onClose={closeModal}
        almacenAEditar={almacenAEditar}
        onSubmit={handleSubmit}
        isLoading={isCreating || isUpdating}
      />

      {/* Modal de Eliminación */}
      <EntityDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={handleEliminarAlmacen}
        entity="warehouse"
        entityName={almacenAEliminar?.ALNombre || ""}
        isDeleting={isDeleting}
      />
    </div>
  );
}
