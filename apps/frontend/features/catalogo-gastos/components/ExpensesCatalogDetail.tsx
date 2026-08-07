"use client";

import { useExpensesCatalog } from "../hooks/useExpensesCatalogs";
import { useExpensesCatalogManager } from "../hooks/useExpensesCatalogManager";
import { useExpensesCatalogDelete } from "../hooks/useExpensesCatalogDelete";
import { ExpensesCatalogFormModal } from "../forms/ExpensesCatalogFormModal";
import {
  EntityDetails,
  EntitySection,
} from "@/components/shared/entity-details";
import { Receipt, DollarSign, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { EntityDeleteModal } from "@/components/shared/entity-delete-modal";
import { formatearMoneda } from "@/lib/utils";

interface ExpensesCatalogDetailProps {
  expenseSecuencia: string;
}

export function ExpensesCatalogDetail({
  expenseSecuencia,
}: ExpensesCatalogDetailProps) {
  const {
    data: expense,
    isLoading,
    error,
  } = useExpensesCatalog(parseInt(expenseSecuencia));

  const router = useRouter();

  // Hook para Formulario
  const expenseManager = useExpensesCatalogManager();

  // Hook para Eliminación con redirección
  const expenseDelete = useExpensesCatalogDelete({
    onAfterDelete: () => router.push("/expense-catalog"),
    redirectOnDelete: true,
  });

  // Prepare information sections
  const sections: EntitySection[] = expense
    ? [
        {
          title: "General Information",
          icon: <Receipt className="h-5 w-5" />,
          fields: [
            {
              label: "Description",
              value: expense.CGDescripcion,
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Public Price",
              value: formatearMoneda(Number(expense.CGPrecioPublico)),
              icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
      ]
    : [];

  return (
    <>
      <EntityDetails
        title={expense?.CGDescripcion || ""}
        subtitle={expense ? `Sequence: ${expense.CGOrgSecuencia}` : ""}
        sections={sections}
        isLoading={isLoading}
        error={error}
        onEdit={() =>
          expense && expenseManager.openEdit(expense.CGOrgSecuencia)
        }
        onDelete={() =>
          expense &&
          expenseDelete.openDeleteModal(expense.CGId, expense.CGDescripcion)
        }
        notFoundMessage="The expense you are looking for does not exist or has been deleted."
        notFoundIcon={<Receipt className="h-12 w-12 text-muted-foreground" />}
      />

      {/* Expense Form Modal */}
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
    </>
  );
}
