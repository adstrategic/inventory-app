"use client";

import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGroups } from "./hooks/useGroups";
import { useGroupListActions } from "./hooks/useGroupActions";
import { GroupForm } from "./group-form";
import { GroupTable } from "./group-table";
import { GroupFilters } from "./group-filters";
import { GroupActions } from "./group-actions";
import { ErrorBoundary } from "@/components/error-boundary";
import { EntityDeleteModal } from "../shared/entity-delete-modal";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";

export function GroupsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [selectedTab, setSelectedTab] = useState("todos");
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );

  // Parámetros de paginación
  const currentPage = parseInt(searchParams.get("page") || "1");

  // Hook para acciones de grupos
  const {
    isDialogOpen,
    grupoAEliminar,
    grupoAEditar,
    handleCrearGrupo,
    handleEditarGrupoFromList,
    handleEliminarGrupo,
    openEditModalFromList,
    openCreateModal,
    closeModal,
    isCreating,
    isUpdating,
    isDeleting,
    isDeleteModalOpen,
    openDeleteModal,
    closeDeleteModal,
  } = useGroupListActions();

  // Query para obtener grupos
  const { data, isLoading, error, isFetching } = useGroups({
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

  // Filtrar grupos según la búsqueda y la pestaña seleccionada
  const filteredGrupos = data?.data.filter((grupo) => {
    const matchesSearch =
      grupo.GDescripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
      grupo.GNro.toString().includes(searchTerm);

    if (selectedTab === "todos") return matchesSearch;
    // Futuras implementaciones de filtros por estado
    return matchesSearch;
  });

  // Manejo de errores
  if (error) {
    return <ErrorBoundary error={error} entityName="Groups" />;
  }

  // Wrapper para manejar el tipo de retorno de las funciones
  const handleSubmit = async (data: any) => {
    if (grupoAEditar) {
      await handleEditarGrupoFromList(data);
    } else {
      await handleCrearGrupo(data);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">Groups</h1>
            <FeatureTutorialButtons feature="inventoryGroups" />
          </div>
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
              <GroupTable
                grupos={filteredGrupos || []}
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
      <GroupForm
        isDialogOpen={isDialogOpen}
        onClose={closeModal}
        grupoAEditar={grupoAEditar}
        onSubmit={handleSubmit}
        isLoading={isCreating || isUpdating}
      />

      {/* Modal de Eliminación */}
      <EntityDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={handleEliminarGrupo}
        entity="group"
        entityName={grupoAEliminar?.GDescripcion || ""}
        isDeleting={isDeleting}
      />
    </div>
  );
}
