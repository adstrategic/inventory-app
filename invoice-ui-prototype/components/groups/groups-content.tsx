"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGroups } from "./hooks/useGroups";
import { useGroupActions } from "./hooks/useGroupActions";
import { GroupForm } from "./group-form";
import { GroupTable } from "./group-table";
import { GroupFilters } from "./group-filters";
import { GroupActions } from "./group-actions";
import { ErrorBoundary } from "@/components/error-boundary";

export function GroupsContent() {
  const searchParams = useSearchParams();
  const [selectedTab, setSelectedTab] = useState("todos");
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );

  // Hook para acciones de grupos
  const {
    isDialogOpen,
    grupoAEditar,
    handleCrearGrupo,
    handleEditarGrupo,
    handleEliminarGrupo,
    openEditModal,
    openCreateModal,
    closeModal,
    isCreating,
    isUpdating,
    isDeleting,
  } = useGroupActions();

  // Query para obtener grupos
  const { data, isLoading, error, isFetching } = useGroups({
    search: searchTerm || undefined,
  });

  // Filtrar grupos según la búsqueda y la pestaña seleccionada
  const filteredGrupos = data?.data.filter((grupo) => {
    const matchesSearch =
      grupo.descripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
      grupo.nro.toString().includes(searchTerm);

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
    const result = grupoAEditar
      ? await handleEditarGrupo(data)
      : await handleCrearGrupo(data);

    if (!result.success) {
      throw result.error;
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Groups</h1>
          <p className="text-sm text-muted-foreground">
            Manage your product groups and categories
          </p>
        </div>

        <GroupActions onOpenCreateModal={openCreateModal} />
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <GroupFilters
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
              <GroupTable
                grupos={filteredGrupos || []}
                isLoading={isLoading}
                onEdit={openEditModal}
                onDelete={handleEliminarGrupo}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Form Modal */}
      <GroupForm
        isDialogOpen={isDialogOpen}
        onClose={closeModal}
        grupoAEditar={grupoAEditar}
        onSubmit={handleSubmit}
        isLoading={isCreating || isUpdating}
      />
    </div>
  );
}
