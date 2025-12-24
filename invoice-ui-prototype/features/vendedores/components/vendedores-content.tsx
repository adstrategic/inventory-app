"use client";

// React
import { useState } from "react";

// Next.js
import { useSearchParams, useRouter, usePathname } from "next/navigation";

// UI Components
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ErrorBoundary } from "@/components/error-boundary";
import { EntityDeleteModal } from "@/components/shared/entity-delete-modal";

// Hooks
import { useVendedores } from "../hooks/useVendedores";
import { useVendedorManager } from "../hooks/useVendedorManager";
import { useVendedorDelete } from "../hooks/useVendedorDelete";

// Components
import { VendedorTable } from "./vendedores-table";
import { VendedorFilters } from "./vendedores-filter";
import { VendedorActions } from "./vendedores-actions";
import { VendedorFormModal } from "../forms/VendedorFormModal";

export function VendedoresContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [selectedTab, setSelectedTab] = useState("todos");
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );

  // Parámetros de paginación
  const currentPage = parseInt(searchParams.get("page") || "1");

  // Hook para manejo del Formulario (Create/Edit)
  const vendedorManager = useVendedorManager();

  // Hook para manejo de Eliminación
  const vendedorDelete = useVendedorDelete();

  // Query para obtener vendedores
  const { data, isLoading, error, isFetching } = useVendedores({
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

  // Filtrar clientes según la búsqueda y la pestaña seleccionada
  // TODO: Implementar filtros en el futuro

  // const filteredClientes = data?.data.filter((cliente) => {
  //   const matchesSearch =
  //     cliente.CRazonSocial.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     cliente.CNombreCliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     cliente.CTelefono1.toString().includes(searchTerm.toLowerCase()) ||
  //     cliente.CCorreo1.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     cliente.CNitCedula.toLowerCase().includes(searchTerm.toLowerCase());

  //   if (selectedTab === "todos") return matchesSearch;
  //   // Futuras implementaciones de filtros por estado
  //   return matchesSearch;
  // });

  // Manejo de errores
  if (error) {
    return <ErrorBoundary error={error} entityName="Vendors" />;
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Vendors</h1>
          <p className="text-sm text-muted-foreground">
            Manage your vendors and their information
          </p>
        </div>

        <VendedorActions onOpenCreateModal={vendedorManager.openCreate} />
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <VendedorFilters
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
              <VendedorTable
                vendedores={data?.data || []}
                isLoading={isLoading}
                onDelete={(id, descripcion) =>
                  vendedorDelete.openDeleteModal(id, descripcion)
                }
                onEdit={(vendedor) =>
                  vendedorManager.openEdit(vendedor.VOrgSecuencia)
                }
                currentPage={currentPage}
                totalPages={data?.pagination.totalPages || 1}
                totalItems={data?.pagination.totalItems || 0}
                onPageChange={handlePageChange}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Vendedor Form Modal */}
      <VendedorFormModal
        isOpen={vendedorManager.isOpen}
        onClose={vendedorManager.close}
        mode={vendedorManager.mode}
        initialData={vendedorManager.vendedor}
        form={vendedorManager.form}
        onSubmit={vendedorManager.onSubmit}
        isLoading={vendedorManager.isMutating}
        isLoadingVendedor={vendedorManager.isLoadingVendedor}
        vendedorError={vendedorManager.vendedorError}
      />

      {/* Delete Confirmation Modal */}
      <EntityDeleteModal
        isOpen={vendedorDelete.isDeleteModalOpen}
        onClose={vendedorDelete.closeDeleteModal}
        onConfirm={vendedorDelete.handleDeleteConfirm}
        entity="vendor"
        entityName={vendedorDelete.vendedorAEliminar?.descripcion || ""}
        isDeleting={vendedorDelete.isDeleting}
      />
    </div>
  );
}
