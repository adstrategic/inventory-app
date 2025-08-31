"use client";

import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProducts } from "./hooks/useProducts";
import { useProductListActions } from "./hooks/useProductActions";
import { ProductForm } from "./product-form";
import { ProductTable } from "./product-table";
import { ProductFilters } from "./product-filters";
import { ProductActions } from "./product-actions";
import { ErrorBoundary } from "@/components/error-boundary";
import { EntityDeleteModal } from "../shared/entity-delete-modal";

export function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [selectedTab, setSelectedTab] = useState("todos");
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );

  // Parámetros de paginación
  const currentPage = parseInt(searchParams.get("page") || "1");

  // Hook para acciones de productos
  const {
    isDialogOpen,
    productoAEliminar,
    productoAEditar,
    handleCrearProducto,
    handleEditarProductoFromList,
    handleEliminarProducto,
    openEditModalFromList,
    openCreateModal,
    closeModal,
    isCreating,
    isUpdating,
    isDeleting,
    isDeleteModalOpen,
    openDeleteModal,
    closeDeleteModal,
  } = useProductListActions();

  // Query para obtener productos
  const { data, isLoading, error, isFetching } = useProducts({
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

  // Filtrar productos según la búsqueda y la pestaña seleccionada
  const filteredProductos = data?.data.sort(
    (a, b) => Number(a.CKCodigo) - Number(b.CKCodigo)
  );
  // .filter((producto) => {
  //   const matchesSearch =
  //     producto.CKDescripcion.toLowerCase().includes(
  //       searchTerm.toLowerCase()
  //     ) ||
  //     producto.CKReferencia?.toLowerCase().includes(
  //       searchTerm.toLowerCase()
  //     ) ||
  //     producto.grupo.GDescripcion.toLowerCase().includes(
  //       searchTerm.toLowerCase()
  //     ) ||
  //     producto.unidadDeMedida.UMNombre.toLowerCase().includes(
  //       searchTerm.toLowerCase()
  //     );

  //   if (selectedTab === "todos") return matchesSearch;
  //   // Futuras implementaciones de filtros por estado
  //   return matchesSearch;
  // })

  // Manejo de errores
  if (error) {
    return <ErrorBoundary error={error} />;
  }

  // Wrapper para manejar el tipo de retorno de las funciones
  const handleSubmit = async (data: any) => {
    if (productoAEditar) {
      await handleEditarProductoFromList(data);
    } else {
      await handleCrearProducto(data);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-sm text-muted-foreground">
            Manage your product catalog and inventory
          </p>
        </div>

        <ProductActions onOpenCreateModal={openCreateModal} />
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <ProductFilters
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
              <ProductTable
                productos={filteredProductos || []}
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
      <ProductForm
        isDialogOpen={isDialogOpen}
        onClose={closeModal}
        productoAEditar={productoAEditar}
        onSubmit={handleSubmit}
        isLoading={isCreating || isUpdating}
      />

      {/* Modal de Eliminación */}
      <EntityDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={handleEliminarProducto}
        entity="product"
        entityName={productoAEliminar?.CKDescripcion || ""}
        isDeleting={isDeleting}
      />
    </div>
  );
}
