import { useEffect } from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { cn, formatearMoneda } from "@/lib/utils";
import { useExpenseCatalogSelector } from "./hooks/useExpenseCatalogSelector";
import type { ExpenseCatalog } from "@/features/catalogo-gastos";

interface ExpenseCatalogSelectorProps {
  field: {
    value: number | undefined;
    onChange: (value: number | null) => void;
  };
  initialExpense: ExpenseCatalog | null;
  /** Fired whenever an expense is picked. Use it to prefill description/price. */
  onExpenseSelect?: (expense: ExpenseCatalog) => void;
  showLabel?: boolean;
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
}

export const ExpenseCatalogSelector = ({
  field,
  initialExpense,
  onExpenseSelect,
  showLabel,
  label = "Expense *",
  placeholder = "Select expense...",
  searchPlaceholder = "Search expense...",
}: ExpenseCatalogSelectorProps) => {
  const {
    expenseQuery,
    openExpenses,
    expenses,
    loadingExpenses,
    isFetched,
    selectedExpense,
    handleExpenseSearch,
    handleExpenseSelect,
    clearSelectedExpense,
    toggleExpensePopover,
  } = useExpenseCatalogSelector(initialExpense);

  // Función para manejar la selección
  const handleSelect = (expense: ExpenseCatalog | null) => {
    if (expense) {
      field.onChange(expense.CGId);
      handleExpenseSelect(expense);
      if (onExpenseSelect) {
        onExpenseSelect(expense);
      }
    } else {
      field.onChange(null);
      handleExpenseSelect(null);
      toggleExpensePopover(false);
    }
  };

  useEffect(() => {
    const hasInvalidValue =
      field.value == null ||
      (typeof field.value === "number" && field.value <= 0);

    if (hasInvalidValue && selectedExpense) {
      clearSelectedExpense();
    }
  }, [field.value, selectedExpense, clearSelectedExpense]);

  return (
    <FormItem>
      {showLabel && <FormLabel>{label}</FormLabel>}
      <Popover open={openExpenses} onOpenChange={toggleExpensePopover}>
        <PopoverTrigger asChild>
          <FormControl>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={openExpenses}
              className={cn(
                "w-full justify-between text-left font-normal",
                !selectedExpense && "text-muted-foreground",
              )}
              type="button"
            >
              {selectedExpense ? selectedExpense.CGDescripcion : placeholder}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </FormControl>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder={searchPlaceholder}
              value={expenseQuery}
              onValueChange={handleExpenseSearch}
            />
            {(loadingExpenses || isFetched) && (
              <CommandEmpty>
                {loadingExpenses ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="ml-2">Loading...</span>
                  </div>
                ) : (
                  "No expenses found."
                )}
              </CommandEmpty>
            )}
            <CommandGroup className="max-h-64 overflow-auto">
              {!loadingExpenses &&
                expenses.map((expense) => (
                  <CommandItem
                    key={expense.CGId}
                    value={expense.CGId.toString()}
                    onSelect={() => handleSelect(expense)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        selectedExpense?.CGId === expense.CGId
                          ? "opacity-100"
                          : "opacity-0",
                      )}
                    />
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {expense.CGDescripcion}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatearMoneda(Number(expense.CGPrecioPublico))}
                      </span>
                    </div>
                  </CommandItem>
                ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
      <FormMessage />
    </FormItem>
  );
};
