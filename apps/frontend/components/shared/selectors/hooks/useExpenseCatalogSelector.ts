import { useState, useCallback } from "react";
import { useExpensesCatalogs } from "@/features/catalogo-gastos";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { ExpenseCatalog } from "@/features/catalogo-gastos";

export const useExpenseCatalogSelector = (
  initialExpense: ExpenseCatalog | null,
) => {
  const [expenseQuery, setExpenseQuery] = useState(
    initialExpense?.CGDescripcion || "",
  );
  const [openExpenses, setOpenExpenses] = useState(false);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const [selectedExpense, setSelectedExpense] =
    useState<ExpenseCatalog | null>(initialExpense || null);

  const debouncedQuery = useDebouncedValue(expenseQuery, 300);
  const shouldFetch = hasUserInteracted && debouncedQuery === expenseQuery;

  const initialData =
    initialExpense && !hasUserInteracted
      ? {
          data: [initialExpense],
          pagination: {
            page: 1,
            totalItems: 1,
            totalPages: 1,
          },
        }
      : undefined;

  const {
    data: expensesData,
    isFetching: loadingExpenses,
    isFetched,
  } = useExpensesCatalogs({
    search: shouldFetch ? debouncedQuery : undefined,
    initialData,
  });

  const expenses = expensesData?.data || [];

  const handleExpenseSearch = useCallback((query: string) => {
    setExpenseQuery(query);
    setHasUserInteracted((prev) => {
      if (!prev) return true;
      return prev;
    });
  }, []);

  const toggleExpensePopover = useCallback(
    (open: boolean) => {
      setOpenExpenses(open);
      if (!open) {
        setExpenseQuery(selectedExpense?.CGDescripcion || "");
      }
    },
    [selectedExpense],
  );

  const handleExpenseSelect = useCallback((expense: ExpenseCatalog | null) => {
    setSelectedExpense(expense);
    setOpenExpenses(false);
    setExpenseQuery(expense?.CGDescripcion || "");
  }, []);

  const clearSelectedExpense = useCallback(() => {
    setSelectedExpense(null);
    setExpenseQuery("");
  }, []);

  return {
    expenseQuery,
    openExpenses,
    expenses,
    loadingExpenses,
    isFetched,
    hasUserInteracted,
    selectedExpense,
    handleExpenseSearch,
    handleExpenseSelect,
    clearSelectedExpense,
    toggleExpensePopover,
  };
};
