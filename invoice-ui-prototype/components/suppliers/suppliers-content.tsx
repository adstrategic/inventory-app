"use client";

import { useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProveedores } from "./hooks/useSuppliers";
import { useSupplierListActions } from "./hooks/useSupplierActions";
import { SupplierForm } from "./supplier-form";
import { SupplierTable } from "./supplier-table";
import { SupplierFilters } from "./supplier-filter";
import { SupplierActions } from "./supplier-actions";
import { ErrorBoundary } from "../error-boundary";
import { EntityDeleteModal } from "../shared/entity-delete-modal";

export function ProveedoresContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [selectedTab, setSelectedTab] = useState("todos");
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );

  // Parámetros de paginación
  const currentPage = parseInt(searchParams.get("page") || "1");

  // Hook para acciones de proveedores
  const {
    isCreateModalOpen,
    isEditModalOpen,
    proveedorAEliminar,
    proveedorAEditar,
    handleCrearProveedor,
    handleEditarProveedor,
    handleEliminarProveedor,
    openEditModal,
    openCreateModal,
    closeCreateModal,
    closeEditModal,
    isCreating,
    isUpdating,
    isDeleting,
    isDeleteModalOpen,
    openDeleteModal,
    closeDeleteModal,
  } = useSupplierListActions();

  // Query para obtener proveedores
  const { data, isLoading, error, isFetching } = useProveedores({
    page: currentPage,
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

  // Filtrar proveedores según la búsqueda y la pestaña seleccionada
  const filteredProveedores = data?.data.filter((proveedor) => {
    const matchesSearch =
      proveedor.MPResponsable.toLowerCase().includes(
        searchTerm.toLowerCase()
      ) ||
      proveedor.MPTelefono1.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proveedor.MPCorreo1.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proveedor.MPDescripcion.toLowerCase().includes(searchTerm.toLowerCase());

    if (selectedTab === "todos") return matchesSearch;
    // Futuras implementaciones de filtros por estado
    return matchesSearch;
  });

  // Manejo de errores
  if (error) {
    return <ErrorBoundary error={error} />;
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

        <SupplierActions onOpenCreateModal={openCreateModal} />
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <SupplierFilters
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
              <SupplierTable
                proveedores={filteredProveedores || []}
                isLoading={isLoading}
                onDelete={openDeleteModal}
                onEdit={openEditModal}
                currentPage={currentPage}
                totalPages={data?.pagination.totalPages || 1}
                totalItems={data?.pagination.totalItems || 0}
                onPageChange={handlePageChange}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Create Modal */}
      <SupplierForm
        isDialogOpen={isCreateModalOpen}
        onClose={closeCreateModal}
        proveedorAEditar={null}
        onSubmit={handleCrearProveedor}
        isLoading={isCreating}
      />

      {/* Edit Modal */}
      <SupplierForm
        isDialogOpen={isEditModalOpen}
        onClose={closeEditModal}
        proveedorAEditar={proveedorAEditar}
        onSubmit={handleEditarProveedor}
        isLoading={isUpdating}
      />

      {/* Modal de Eliminación */}
      <EntityDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={handleEliminarProveedor}
        entity="supplier"
        entityName={proveedorAEliminar?.MPDescripcion || ""}
        isDeleting={isDeleting}
      />
    </div>
  );
}
