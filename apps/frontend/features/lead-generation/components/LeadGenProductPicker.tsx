"use client";

import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useProductSelector } from "@/components/shared/selectors/hooks/useProductSelector";
import type { Producto } from "@/features/products";

interface LeadGenProductPickerProps {
  selectedIds: Set<number>;
  onAdd: (product: Producto) => void;
}

export function LeadGenProductPicker({
  selectedIds,
  onAdd,
}: LeadGenProductPickerProps) {
  const {
    productoQuery,
    openProductos,
    productos,
    loadingProductos,
    isFetched,
    handleProductoSearch,
    toggleProductoPopover,
  } = useProductSelector(null, { groupByDescription: true });

  const handleSelect = (product: Producto) => {
    if (selectedIds.has(product.CKId)) return;
    onAdd(product);
    toggleProductoPopover(false);
  };

  const handleOpenChange = (open: boolean) => {
    toggleProductoPopover(open);
    if (open) {
      // Trigger fetch on open (useProductSelector only loads after user interaction)
      handleProductoSearch(productoQuery || "");
    }
  };

  return (
    <Popover open={openProductos} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={openProductos}
          aria-label="Add product from catalog"
          className={cn(
            "w-full justify-between font-normal text-muted-foreground",
          )}
          type="button"
        >
          Add product from catalog…
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] p-0"
        align="start"
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search product…"
            value={productoQuery}
            onValueChange={handleProductoSearch}
          />
          {(loadingProductos || isFetched) && (
            <CommandEmpty>
              {loadingProductos ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="ml-2">Loading…</span>
                </div>
              ) : (
                "No products found."
              )}
            </CommandEmpty>
          )}
          <CommandGroup className="max-h-64 overflow-auto">
            {!loadingProductos &&
              productos.map((producto) => {
                const alreadySelected = selectedIds.has(producto.CKId);
                return (
                  <CommandItem
                    key={producto.CKId}
                    value={producto.CKId.toString()}
                    disabled={alreadySelected}
                    onSelect={() => handleSelect(producto)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        alreadySelected ? "opacity-100" : "opacity-0",
                      )}
                    />
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {producto.CKDescripcion}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Code: {producto.CKCodigo}
                        {producto.grupo?.GDescripcion
                          ? ` · ${producto.grupo.GDescripcion}`
                          : ""}
                      </span>
                    </div>
                  </CommandItem>
                );
              })}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
