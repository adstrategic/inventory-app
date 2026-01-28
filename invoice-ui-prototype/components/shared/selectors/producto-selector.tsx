import { Check, ChevronsUpDown, Loader2, GitBranch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  grupoNro?: number; // Si se proporciona, solo muestra productos de este grupo (ej: 999)
  parentOnly?: boolean; // Si es true, solo muestra productos sin padre (productos padre)
  excludeParentsWithVariants?: boolean; // Si es true, excluye productos padre que tienen variantes
  label?: string; // Etiqueta personalizada para el campo
  placeholder?: string; // Placeholder personalizado para el botón
  searchPlaceholder?: string; // Placeholder personalizado para la búsqueda
  allowNone?: boolean; // Si es true, permite seleccionar "None"
}

export const ProductoSelector = ({
  field,
  initialProduct,
  onProductSelect,
  grupoNro,
  parentOnly,
  excludeParentsWithVariants,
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
    hasUserInteracted,
    isFetched,
    selectedProducto,
    handleProductoSearch,
    handleProductoSelect,
    toggleProductoPopover,
  } = useProductSelector(initialProduct, { grupoNro, parentOnly, excludeParentsWithVariants });

  // Función para manejar la selección
  const handleSelect = (producto: Producto | null) => {
    if (producto) {
      field.onChange(producto.CKId);
      handleProductoSelect(producto);
      // Callback para notificar al componente padre (para actualizar precio)
      if (onProductSelect) {
        onProductSelect(producto);
      }
    } else {
      // Handle "None" selection
      field.onChange(null);
      handleProductoSelect(null as any);
      toggleProductoPopover(false);
    }
  };

  return (
    <FormItem>
      <FormLabel>{label}</FormLabel>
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
                <CommandItem
                  value="none"
                  onSelect={() => handleSelect(null)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      !selectedProducto ? "opacity-100" : "opacity-0"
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
                          : "opacity-0"
                      )}
                    />
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {producto.CKDescripcion}
                        </span>
                        {producto.productoPadre && (
                          <Badge variant="secondary" className="text-xs">
                            <GitBranch className="h-3 w-3 mr-1" />
                            Variant
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        Code: {producto.CKCodigo} | Ref:{" "}
                        {producto.CKOrigen || "N/A"}
                        {producto.productoPadre &&
                          ` | Parent: ${producto.productoPadre.CKDescripcion}`}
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
