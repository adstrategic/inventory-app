"use client";

import { useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMovimientos } from "./hooks/useMovimientos";
import { useMovimientoListActions } from "./hooks/useMovimientoActions";
import { MovementForm } from "./movement-form";
import { MovementTable } from "./movement-table";
import { MovementFilters } from "./movement-filters";
import { MovementActions } from "./movement-actions";
import { ErrorBoundary } from "../error-boundary";
import type { FiltrosMovimientos } from "@/lib/api/movimientos";

export function MovementsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [selectedTab, setSelectedTab] = useState("todos");
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );
  const [activeFilters, setActiveFilters] = useState<FiltrosMovimientos>({});

  // Parámetros de paginación
  const currentPage = parseInt(searchParams.get("page") || "1");

  // Hook para acciones de movimientos
  const {
    isDialogOpen,
    handleCrearMovimiento,
    handleVerDetalles,
    openCreateModal,
    closeModal,
    isCreating,
  } = useMovimientoListActions();

  // Construir parámetros de consulta
  const queryParams: FiltrosMovimientos = {
    page: currentPage,
    limit: 10,
    search: searchTerm || undefined,
    ...activeFilters,
  };

  // Query para obtener movimientos
  const { data, isLoading, error, isFetching } = useMovimientos(queryParams);

  // Handle page change
  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  // Handle search change with pagination reset
  const handleSearchChange = (search: string) => {
    setSearchTerm(search);
    const params = new URLSearchParams(searchParams);
    if (search) {
      params.set("search", search);
    } else {
      params.delete("search");
    }
    params.set("page", "1"); // Reset to first page
    router.push(`${pathname}?${params.toString()}`);
  };

  // Handle filter change
  const handleFilterChange = (filters: FiltrosMovimientos) => {
    setActiveFilters(filters);
    const params = new URLSearchParams(searchParams);
    params.set("page", "1"); // Reset to first page

    // Aplicar filtros a URL
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, value.toString());
      } else {
        params.delete(key);
      }
    });

    router.push(`${pathname}?${params.toString()}`);
  };

  // Filtrar movimientos si es necesario (por ahora solo por tab)
  const filteredMovimientos = data?.data || [];

  // Manejo de errores
  if (error) {
    return <ErrorBoundary error={error} />;
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Movimientos de Kardex</h1>
          <p className="text-sm text-muted-foreground">
            Gestión de entradas y salidas de inventario
          </p>
        </div>

        <MovementActions onOpenCreateModal={openCreateModal} />
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <MovementFilters
            searchTerm={searchTerm}
            onSearchChange={handleSearchChange}
            onFilterChange={handleFilterChange}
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
                  Todos los Movimientos
                  {data?.pagination.totalItems && (
                    <span className="ml-2 bg-gray-200 px-2 py-1 rounded-full text-xs">
                      {data.pagination.totalItems}
                    </span>
                  )}
                </TabsTrigger>
                {/* Futuras pestañas para filtros por tipo */}
                {/* <TabsTrigger value="entradas">Entradas</TabsTrigger> */}
                {/* <TabsTrigger value="salidas">Salidas</TabsTrigger> */}
              </TabsList>
            </div>

            <TabsContent value="todos" className="p-0">
              <div className="p-4">
                <MovementTable
                  movimientos={filteredMovimientos}
                  isLoading={isLoading || isFetching}
                  onViewDetails={handleVerDetalles}
                  currentPage={currentPage}
                  totalPages={data?.pagination.totalPages || 1}
                  totalItems={data?.pagination.totalItems || 0}
                  onPageChange={handlePageChange}
                />
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Form Modal */}
      <Dialog open={isDialogOpen} onOpenChange={closeModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nuevo Movimiento de Kardex</DialogTitle>
          </DialogHeader>
          <MovementForm
            onSubmit={handleCrearMovimiento}
            isLoading={isCreating}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

