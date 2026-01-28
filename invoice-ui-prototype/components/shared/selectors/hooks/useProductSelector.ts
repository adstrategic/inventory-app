import { useState, useCallback, useMemo } from "react";
import { useProducts } from "@/features/products";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { Producto } from "@/features/products";

interface UseProductSelectorOptions {
  grupoNro?: number; // Si se proporciona, solo muestra productos de este grupo
  parentOnly?: boolean; // Si es true, solo muestra productos sin padre (productos padre)
  excludeParentsWithVariants?: boolean; // Si es true, excluye productos padre que tienen variantes
}

export const useProductSelector = (
  initialProducto: Producto | null,
  options?: UseProductSelectorOptions
) => {
  const { grupoNro, parentOnly, excludeParentsWithVariants } = options || {};
  // Inicializar con producto si se proporciona, sino ""
  const [productoQuery, setProductoQuery] = useState(
    initialProducto?.CKDescripcion || ""
  );
  const [openProductos, setOpenProductos] = useState(false);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  // Estado para guardar el producto seleccionado completo
  const [selectedProducto, setSelectedProducto] = useState<Producto | null>(
    initialProducto || null
  );

  // Debounce de la búsqueda para evitar llamadas por cada tecla
  const debouncedQuery = useDebouncedValue(productoQuery, 300);

  const shouldFetch = hasUserInteracted && debouncedQuery === productoQuery;

  // Preparar initialData si hay producto inicial y el usuario no ha interactuado
  const initialData =
    initialProducto && !hasUserInteracted
      ? {
          data: [initialProducto],
          pagination: {
            page: 1,
            limit: 10,
            totalItems: 1,
            totalPages: 1,
          },
        }
      : undefined;

  // Query para buscar productos - solo cuando hay interacción del usuario
  // Nota: useProducts no tiene enabled, así que siempre se ejecuta pero con search undefined si no hay interacción
  // Si grupoNro está definido, filtrar por ese grupo; si no, excluir grupo 999 por defecto
  const {
    data: productosData,
    isFetching: loadingProductos,
    isFetched,
  } = useProducts({
    search: shouldFetch ? debouncedQuery : undefined,
    parentOnly: parentOnly,
    ...(grupoNro !== undefined
      ? { grupoNro } // Filtrar por grupo específico
      : { excludeGrupoNro: 999 }), // Por defecto, excluir productos del grupo 999
    initialData,
  });

  // Calcular la lista a mostrar con filtrado opcional
  const productos = useMemo(() => {
    const baseProductos = productosData?.data || [];
    
    // Si no se requiere excluir padres con variantes, retornar la lista base
    if (!excludeParentsWithVariants) {
      return baseProductos;
    }
    
    // Filtrar productos que tienen variantes (productos padre con variantes)
    return baseProductos.filter(producto => {
      return !producto.variantes || producto.variantes.length === 0;
    });
  }, [productosData, excludeParentsWithVariants]);

  // Función para manejar la búsqueda de productos
  const handleProductoSearch = useCallback((query: string) => {
    setProductoQuery(query);
    setHasUserInteracted((prev) => {
      if (!prev) return true;
      return prev;
    });
  }, []);

  // Función para abrir/cerrar el popover
  // Optimizada: resetea el query directamente cuando se cierra, sin useEffect
  const toggleProductoPopover = useCallback(
    (open: boolean) => {
      setOpenProductos(open);
      // Si se cierra, resetear el query al producto seleccionado
      if (!open) {
        setProductoQuery(selectedProducto?.CKDescripcion || "");
      }
    },
    [selectedProducto]
  );

  // Función para manejar la selección de un producto
  const handleProductoSelect = useCallback((producto: Producto | null) => {
    setSelectedProducto(producto);
    setOpenProductos(false);
    // Resetear el query al producto seleccionado
    setProductoQuery(producto?.CKDescripcion || "");
  }, []);

  return {
    productoQuery,
    openProductos,
    productos,
    loadingProductos,
    isFetched, // Indica si la búsqueda ya se completó al menos una vez
    hasUserInteracted,
    selectedProducto,
    handleProductoSearch,
    handleProductoSelect,
    toggleProductoPopover,
  };
};
