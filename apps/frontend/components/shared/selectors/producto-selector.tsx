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
import { cn } from "@/lib/utils";
import { useProductSelector } from "./hooks/useProductSelector";
import type { Producto } from "@/features/products";

interface ProductoSelectorProps {
  field: {
    value: number | undefined;
    onChange: (value: number | null) => void;
  };
  initialProduct: Producto | null;
  onProductSelect?: (producto: Producto) => void;
  showLabel?: boolean;
  paisId?: number;
  label?: string; // Etiqueta personalizada para el campo
  placeholder?: string; // Placeholder personalizado para el botón
  searchPlaceholder?: string; // Placeholder personalizado para la búsqueda
  allowNone?: boolean; // Si es true, permite seleccionar "None"
}

export const ProductoSelector = ({
  field,
  initialProduct,
  onProductSelect,
  showLabel,
  paisId,
  label = "Product *",
  placeholder = "Select product...",
  searchPlaceholder = "Search product...",
  allowNone = false,
}: ProductoSelectorProps) => {
  const {
    productoQuery,
    openProductos,
    productos,
    loadingProductos,
    isFetched,
    selectedProducto,
    handleProductoSearch,
    handleProductoSelect,
    clearSelectedProducto,
    toggleProductoPopover,
  } = useProductSelector(initialProduct, { paisId });

  // Función para manejar la selección
  const handleSelect = (producto: Producto | null) => {
    if (producto) {
      field.onChange(producto.CKId);
      handleProductoSelect(producto);
      if (onProductSelect) {
        onProductSelect(producto);
      }
    } else {
      field.onChange(null);
      handleProductoSelect(null as any);
      toggleProductoPopover(false);
    }
  };

  useEffect(() => {
    const hasInvalidValue =
      field.value == null ||
      (typeof field.value === "number" && field.value <= 0);

    if (hasInvalidValue && selectedProducto) {
      clearSelectedProducto();
    }
  }, [field.value, selectedProducto, clearSelectedProducto]);

  return (
    <FormItem>
      {showLabel && <FormLabel>{label}</FormLabel>}
      <Popover open={openProductos} onOpenChange={toggleProductoPopover}>
        <PopoverTrigger asChild>
          <FormControl>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={openProductos}
              className={cn(
                "w-full justify-between text-left font-normal",
                !selectedProducto && "text-muted-foreground",
              )}
              type="button"
            >
              {selectedProducto
                ? selectedProducto.CKDescripcion
                : allowNone && !selectedProducto && field.value === null
                  ? "None (Standalone Product)"
                  : placeholder}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </FormControl>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder={searchPlaceholder}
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
                  "No products found."
                )}
              </CommandEmpty>
            )}
            <CommandGroup className="max-h-64 overflow-auto">
              {allowNone && (
                <CommandItem value="none" onSelect={() => handleSelect(null)}>
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      !selectedProducto ? "opacity-100" : "opacity-0",
                    )}
                  />
                  <span className="font-medium">None (Standalone Product)</span>
                </CommandItem>
              )}
              {!loadingProductos &&
                productos.map((producto) => (
                  <CommandItem
                    key={producto.CKId}
                    value={producto.CKId.toString()}
                    onSelect={() => handleSelect(producto)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        selectedProducto?.CKId === producto.CKId
                          ? "opacity-100"
                          : "opacity-0",
                      )}
                    />
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {producto.CKDescripcion}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Code: {producto.CKCodigo} | Origin:{" "}
                        {producto.origenPais?.nombre || "N/A"}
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
