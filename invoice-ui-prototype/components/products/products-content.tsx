"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProducts } from "./hooks/useProducts";
import { useProductActions } from "./hooks/useProductActions";
import { ProductForm } from "./product-form";
import { ProductTable } from "./product-table";
import { ProductFilters } from "./product-filters";
import { ProductActions } from "./product-actions";
import { ErrorBoundary } from "@/components/error-boundary";

export function ProductsContent() {
  const searchParams = useSearchParams();
  const [selectedTab, setSelectedTab] = useState("todos");
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );

  // Hook para acciones de productos
  const {
    isDialogOpen,
    productoAEditar,
    handleCrearProducto,
    handleEditarProducto,
    handleEliminarProducto,
    openEditModal,
    openCreateModal,
    closeModal,
    isCreating,
    isUpdating,
    isDeleting,
  } = useProductActions();

  // Query para obtener productos
  const { data, isLoading, error, isFetching } = useProducts({
    search: searchTerm || undefined,
  });

  // Filtrar productos según la búsqueda y la pestaña seleccionada
  const filteredProductos = data?.data.filter((producto) => {
    const matchesSearch =
      producto.CKDescripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
      producto.CKReferencia?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      producto.grupo.descripcion
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      producto.unidadDeMedida.nombre
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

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
    const result = productoAEditar
      ? await handleEditarProducto(data)
      : await handleCrearProducto(data);

    if (!result.success) {
      throw result.error;
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-sm text-muted-foreground">
            Manage your inventory products and pricing
          </p>
        </div>

        <ProductActions onOpenCreateModal={openCreateModal} />
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <ProductFilters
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
              <ProductTable
                productos={filteredProductos || []}
                isLoading={isLoading}
                onEdit={openEditModal}
                onDelete={handleEliminarProducto}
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
    </div>
  );
}
