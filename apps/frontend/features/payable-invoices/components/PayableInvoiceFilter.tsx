"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
  Search,
  CalendarIcon,
  Check,
  ChevronsUpDown,
  Loader2,
  X,
} from "lucide-react";
import { DateRange } from "react-day-picker";
import { cn } from "@/lib/utils";
import { useProveedorSelector } from "@/components/shared/selectors/hooks/useProveedorSelector";
import type { Proveedor } from "@/lib/api/proveedores";

/**
 * Supplier combobox for the filter bar. The shared ProveedorSelector is bound
 * to react-hook-form (it renders FormItem/FormControl), so this filter reuses
 * its data hook instead and keeps the selection in plain state.
 */
function SupplierFilterCombobox({
  supplier,
  onSupplierChange,
}: {
  supplier: Proveedor | null;
  onSupplierChange: (supplier: Proveedor | null) => void;
}) {
  const {
    proveedorQuery,
    openProveedores,
    proveedores,
    loadingProveedores,
    hasUserInteracted,
    isFetched,
    selectedProveedor,
    handleProveedorSearch,
    handleProveedorSelect,
    toggleProveedorPopover,
  } = useProveedorSelector(supplier);

  return (
    <Popover open={openProveedores} onOpenChange={toggleProveedorPopover}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={openProveedores}
          className={cn(
            "w-full justify-between text-left font-normal",
            !selectedProveedor && "text-muted-foreground",
          )}
          type="button"
        >
          {selectedProveedor
            ? selectedProveedor.MPDescripcion
            : "All suppliers"}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[--radix-popover-trigger-width] p-0"
        align="start"
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search supplier..."
            value={proveedorQuery}
            onValueChange={handleProveedorSearch}
          />
          {(loadingProveedores || isFetched) && (
            <CommandEmpty>
              {loadingProveedores ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="ml-2">Loading...</span>
                </div>
              ) : (
                "No suppliers found."
              )}
            </CommandEmpty>
          )}
          <CommandGroup className="max-h-64 overflow-auto">
            {!hasUserInteracted && (
              <CommandItem disabled>Type to search for a supplier...</CommandItem>
            )}
            {!loadingProveedores &&
              proveedores.map((proveedor) => (
                <CommandItem
                  key={proveedor.MPId}
                  value={proveedor.MPId.toString()}
                  onSelect={() => {
                    handleProveedorSelect(proveedor);
                    onSupplierChange(proveedor);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      selectedProveedor?.MPId === proveedor.MPId
                        ? "opacity-100"
                        : "opacity-0",
                    )}
                  />
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {proveedor.MPDescripcion}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      NIT: {proveedor.MPNro}
                    </span>
                  </div>
                </CommandItem>
              ))}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

interface PayableInvoiceFilterProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  dateRange?: { from?: Date; to?: Date };
  onDateRangeChange: (from: Date | undefined, to: Date | undefined) => void;
  supplier: Proveedor | null;
  onSupplierChange: (supplier: Proveedor | null) => void;
}

export function PayableInvoiceFilter({
  searchTerm,
  onSearchChange,
  dateRange,
  onDateRangeChange,
  supplier,
  onSupplierChange,
}: PayableInvoiceFilterProps) {
  const rangeForCalendar: DateRange | undefined =
    dateRange?.from || dateRange?.to
      ? { from: dateRange.from, to: dateRange.to }
      : undefined;

  const hasDateRange = dateRange?.from || dateRange?.to;

  return (
    <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
      {/* Search Input */}
      <div className="relative flex-1 min-w-0">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Search by invoice number or supplier..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Supplier filter */}
      <div className="flex items-center gap-1 sm:w-64">
        {/* Remounted on clear so the combobox drops its internal selection */}
        <SupplierFilterCombobox
          key={supplier?.MPId ?? "all"}
          supplier={supplier}
          onSupplierChange={onSupplierChange}
        />
        {supplier && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            title="Clear supplier filter"
            onClick={() => onSupplierChange(null)}
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Clear supplier filter</span>
          </Button>
        )}
      </div>

      {/* Date range picker */}
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "min-w-[140px] justify-start text-left font-normal",
              !hasDateRange && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {dateRange?.from ? (
              dateRange.to ? (
                <>
                  {dateRange.from.toLocaleDateString()} -{" "}
                  {dateRange.to.toLocaleDateString()}
                </>
              ) : (
                dateRange.from.toLocaleDateString()
              )
            ) : (
              <span>Date range</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={dateRange?.from}
            selected={rangeForCalendar}
            onSelect={(range) => onDateRangeChange(range?.from, range?.to)}
            numberOfMonths={2}
          />
          {hasDateRange && (
            <div className="p-2 border-t">
              <Button
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={() => onDateRangeChange(undefined, undefined)}
              >
                Clear dates
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}
