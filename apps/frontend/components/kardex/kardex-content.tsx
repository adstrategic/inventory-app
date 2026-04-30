"use client";

import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useKardex } from "./hooks/useKardex";
import { useKardexActions } from "./hooks/useKardexActions";
import { KardexForm } from "./kardex-form";
import { KardexTable } from "./kardex-table";
import { KardexFilters } from "./kardex-filters";
import { KardexActions } from "./kardex-actions";
import { ErrorBoundary } from "@/components/error-boundary";

export function KardexContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [selectedTab, setSelectedTab] = useState("todos");
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );

  // Pagination parameters
  const currentPage = parseInt(searchParams.get("page") || "1");

  // Hook for kardex actions
  const {
    isDialogOpen,
    kardexToEdit,
    handleUpdateKardex,
    openEditModalFromList,
    openCreateModal,
    closeModal,
    isUpdating,
  } = useKardexActions();

  // Query to get kardex
  const { data, isLoading, error, isFetching } = useKardex({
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

  // Filter kardex based on search and selected tab
  const filteredKardex = data?.data.filter((item) => {
    const matchesSearch =
      item.invcaruni.CKDescripcion.toLowerCase().includes(
        searchTerm.toLowerCase()
      ) ||
      item.invcaruni.CKReferencia.toLowerCase().includes(
        searchTerm.toLowerCase()
      ) ||
      item.almacen.ALNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.KNroTarjeta.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.KUltimoDetalle.toLowerCase().includes(searchTerm.toLowerCase());

    if (selectedTab === "todos") return matchesSearch;
    // Future implementations of filters by status
    return matchesSearch;
  });

  // Error handling
  if (error) {
    return <ErrorBoundary error={error} entityName="Kardex" />;
  }

  // Wrapper to handle the return type of functions
  const handleSubmit = async (data: any) => {
    if (kardexToEdit) {
      await handleUpdateKardex(data);
    } else {
      // Future implementation for creating new kardex
      console.log("Create new kardex:", data);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Kardex</h1>
          <p className="text-sm text-muted-foreground">
            Manage your inventory tracking and stock control
          </p>
        </div>

        {/* <KardexActions onOpenCreateModal={openCreateModal} /> */}
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <KardexFilters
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
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-[#1ECAD3] data-[state=active]:shadow-none rounded-none"
                >
                  All
                </TabsTrigger>
                {/* Future tabs for status filters */}
              </TabsList>
            </div>

            <TabsContent value="todos" className="p-0">
              <KardexTable
                kardex={filteredKardex || []}
                isLoading={isLoading}
                onEdit={openEditModalFromList}
                onView={(item) => router.push(`/kardex/${item.KOrgSecuencia}`)}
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
      <KardexForm
        isDialogOpen={isDialogOpen}
        onClose={closeModal}
        kardexToEdit={kardexToEdit}
        onSubmit={handleSubmit}
        isLoading={isUpdating}
      />
    </div>
  );
}
