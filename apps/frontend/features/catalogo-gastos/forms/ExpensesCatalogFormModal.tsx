"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ExpensesCatalogForm } from "./ExpensesCatalogForm";
import { LoadingComponent } from "@/components/loading-component";
import type { UseFormReturn } from "react-hook-form";
import type { ExpenseCatalogFormData } from "../schemas/expenses-catalog-form-schema";
import { ErrorBoundary } from "@/components/error-boundary";

interface ExpensesCatalogFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "create" | "edit";
  form: UseFormReturn<ExpenseCatalogFormData>;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  isLoading?: boolean;
  isLoadingExpense?: boolean;
  expenseError?: Error | null;
}

export function ExpensesCatalogFormModal({
  isOpen,
  onClose,
  mode,
  form,
  onSubmit,
  isLoading = false,
  isLoadingExpense = false,
  expenseError = null,
}: ExpensesCatalogFormModalProps) {
  const modalTitle =
    mode === "create" ? "Create New Expense" : "Edit Expense";

  // Handle error state - if expense was not found, show error and close modal
  if (expenseError && mode === "edit") {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] p-0">
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle>{modalTitle}</DialogTitle>
          </DialogHeader>
          <ErrorBoundary
            error={expenseError}
            entityName="Expense"
            url={{
              path: "/expense-catalog",
              displayText: "Back to Expense Catalog",
            }}
          />
        </DialogContent>
      </Dialog>
    );
  }

  // Handle loading state
  if (isLoadingExpense && mode === "edit") {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] p-0">
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle>{modalTitle}</DialogTitle>
          </DialogHeader>

          <ScrollArea className="max-h-[calc(90vh-80px)]">
            <div className="px-6 py-4">
              <LoadingComponent variant="form" rows={4} />
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        className="max-w-2xl max-h-[90vh] p-0"
      >
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle>{modalTitle}</DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-80px)]">
          <div className="px-6 py-4">
            <ExpensesCatalogForm
              form={form}
              mode={mode}
              onSubmit={onSubmit}
              onCancel={onClose}
              isLoading={isLoading}
            />
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
