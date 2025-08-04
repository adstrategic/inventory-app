"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUnits } from "./hooks/useUnits";
import { useUnitActions } from "./hooks/useUnitActions";
import { UnitForm } from "./unit-form";
import { UnitTable } from "./unit-table";
import { UnitFilters } from "./unit-filters";
import { UnitActions } from "./unit-actions";
import { ErrorBoundary } from "@/components/error-boundary";

export function UnitsContent() {
  const searchParams = useSearchParams();
  const [selectedTab, setSelectedTab] = useState("todos");
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );

  // Hook para acciones de unidades
  const {
    isDialogOpen,
    unidadAEditar,
    handleCrearUnidad,
    handleEditarUnidad,
    handleEliminarUnidad,
    openEditModal,
    openCreateModal,
    closeModal,
    isCreating,
    isUpdating,
    isDeleting,
  } = useUnitActions();

  // Query para obtener unidades
  const { data, isLoading, error, isFetching } = useUnits({
    search: searchTerm || undefined,
  });

  // Filtrar unidades según la búsqueda y la pestaña seleccionada
  const filteredUnidades = data?.data.filter((unidad) => {
    const matchesSearch =
      unidad.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      unidad.descripcion.toLowerCase().includes(searchTerm.toLowerCase());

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
    const result = unidadAEditar
      ? await handleEditarUnidad(data)
      : await handleCrearUnidad(data);

    if (!result.success) {
      throw result.error;
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Units</h1>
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
            onSearchChange={setSearchTerm}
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
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none"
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
                onEdit={openEditModal}
                onDelete={handleEliminarUnidad}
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
    </div>
  );
}
