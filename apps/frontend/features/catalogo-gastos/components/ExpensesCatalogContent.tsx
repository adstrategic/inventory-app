"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useExpensesCatalogs } from "../hooks/useExpensesCatalogs";
import { useExpensesCatalogManager } from "../hooks/useExpensesCatalogManager";
import { useExpensesCatalogDelete } from "../hooks/useExpensesCatalogDelete";
import { ExpensesCatalogFormModal } from "../forms/ExpensesCatalogFormModal";
import { ExpensesCatalogTable } from "./ExpensesCatalogTable";
import { ExpensesCatalogFilter } from "./ExpensesCatalogFilter";
import { ExpensesCatalogAction } from "./ExpensesCatalogAction";
import { ErrorBoundary } from "@/components/error-boundary";
import { EntityDeleteModal } from "@/components/shared/entity-delete-modal";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";
import { useDebouncedTableParams } from "@/hooks/useDebouncedTableParams";
import { useTabState } from "@/hooks/useTabState";

export function ExpensesCatalogContent() {
  const { currentPage, setPage, searchTerm, setSearch } =
    useDebouncedTableParams();

  const { setTab } = useTabState({
    defaultValue: "todos",
    resetPaginationOnChange: true,
  });

  // Hook para manejo del Formulario (Create/Edit)
  const expenseManager = useExpensesCatalogManager();

  // Hook para manejo de Eliminación
  const expenseDelete = useExpensesCatalogDelete();

  // Query para obtener gastos
  const { data, isLoading, error } = useExpensesCatalogs({
    search: searchTerm || undefined,
    page: currentPage,
  });

  // Manejo de errores
  if (error) {
    return <ErrorBoundary error={error} entityName="Expenses" />;
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">Expense Catalog</h1>
            <FeatureTutorialButtons feature="expensesCatalog" />
          </div>
          <p className="text-sm text-muted-foreground">
            Manage the services and expenses used on secondary purchase orders
          </p>
        </div>

        <ExpensesCatalogAction onOpenCreateModal={expenseManager.openCreate} />
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <ExpensesCatalogFilter
            searchTerm={searchTerm}
            onSearchChange={setSearch}
          />
        </CardHeader>

        <CardContent className="p-0">
          <Tabs defaultValue="todos" className="w-full" onValueChange={setTab}>
            <div className="border-b px-4">
              <TabsList className="bg-transparent">
                <TabsTrigger
                  value="todos"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-600 data-[state=active]:shadow-none rounded-none"
                >
                  All
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="todos" className="p-0">
              <ExpensesCatalogTable
                gastos={data?.data ?? []}
                isLoading={isLoading}
                onEdit={(gasto) =>
                  expenseManager.openEdit(gasto.CGOrgSecuencia)
                }
                onDelete={(id, descripcion) =>
                  expenseDelete.openDeleteModal(id, descripcion)
                }
                currentPage={currentPage}
                totalPages={data?.pagination.totalPages || 1}
                totalItems={data?.pagination.totalItems || 0}
                onPageChange={setPage}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Expense Form Modal - handles both create and edit */}
      <ExpensesCatalogFormModal
        isOpen={expenseManager.isOpen}
        onClose={expenseManager.close}
        mode={expenseManager.mode}
        form={expenseManager.form}
        onSubmit={expenseManager.onSubmit}
        isLoading={expenseManager.isMutating}
        isLoadingExpense={expenseManager.isLoadingExpense}
        expenseError={expenseManager.expenseError}
      />

      {/* Delete Confirmation Modal */}
      <EntityDeleteModal
        isOpen={expenseDelete.isDeleteModalOpen}
        onClose={expenseDelete.closeDeleteModal}
        onConfirm={expenseDelete.handleDeleteConfirm}
        entity="expense"
        entityName={expenseDelete.gastoAEliminar?.CGDescripcion || ""}
        isDeleting={expenseDelete.isDeleting}
      />
    </div>
  );
}
