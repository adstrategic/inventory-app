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
import { cn } from "@/lib/utils";
import { useProductSelectorGroup999 } from "../hooks/useProductSelectorGroup999";
import type { Producto } from "@/lib/api/productos";

interface ProductoSelectorGroup999Props {
  field: {
    value: number | undefined;
    onChange: (value: number) => void;
  };
  initialProduct: Producto | null;
  onProductSelect?: (producto: Producto) => void;
}

export const ProductoSelectorGroup999 = ({
  field,
  initialProduct,
  onProductSelect,
}: ProductoSelectorGroup999Props) => {
  const {
    productoQuery,
    openProductos,
    productos,
    loadingProductos,
    hasUserInteracted,
    isFetched,
    selectedProducto,
    handleProductoSearch,
    handleProductoSelect,
    toggleProductoPopover,
  } = useProductSelectorGroup999(initialProduct);

  // Función para manejar la selección
  const handleSelect = (producto: Producto) => {
    try {
      handleProductoSelect(producto);
      field.onChange(producto.CKId);
      // Callback para notificar al componente padre (para actualizar precio)
      if (onProductSelect) {
        onProductSelect(producto);
      }
    } catch (error: any) {
      // Error ya manejado en handleProductoSelect
      console.error(error);
    }
  };

  return (
    <FormItem>
      <FormLabel>Product (Group 999) *</FormLabel>
      <Popover open={openProductos} onOpenChange={toggleProductoPopover}>
        <PopoverTrigger asChild>
          <FormControl>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={openProductos}
              className={cn(
                "w-full justify-between text-left font-normal",
                !selectedProducto && "text-muted-foreground"
              )}
              type="button"
            >
              {selectedProducto
                ? selectedProducto.CKDescripcion
                : "Select product from group 999..."}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </FormControl>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput
              placeholder="Search product from group 999..."
              value={productoQuery}
              onValueChange={handleProductoSearch}
            />
            {(loadingProductos || isFetched) && (
              <CommandEmpty>
                {loadingProductos ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="ml-2">Loading...</span>
                  </div>
                ) : (
                  "No products from group 999 found."
                )}
              </CommandEmpty>
            )}
            <CommandGroup className="max-h-64 overflow-auto">
              {!hasUserInteracted && (
                <CommandItem disabled>
                  Type to search for a product from group 999...
                </CommandItem>
              )}
              {!loadingProductos &&
                productos.map((producto) => (
                  <CommandItem
                    key={producto.CKId}
                    value={producto.CKDescripcion}
                    onSelect={() => handleSelect(producto)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        selectedProducto?.CKId === producto.CKId
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {producto.CKDescripcion}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Code: {producto.CKCodigo} | Ref:{" "}
                        {producto.CKOrigen || "N/A"}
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









