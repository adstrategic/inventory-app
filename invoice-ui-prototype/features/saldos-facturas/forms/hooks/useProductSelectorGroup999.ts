import { useState, useCallback, useMemo } from "react";
import { useProducts } from "@/components/products/hooks/useProducts";
import { useGroups } from "@/components/groups/hooks/useGroups";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { Producto } from "@/lib/api/productos";

/**
 * Hook personalizado para selector de productos del grupo 999
 * Solo para facturas manuales
 */
export const useProductSelectorGroup999 = (
  initialProducto: Producto | null
) => {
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

  // Obtener grupo 999
  const { data: gruposData } = useGroups({ search: "999" });
  const grupo999 = useMemo(() => {
    return gruposData?.data?.find((g) => g.GNro === 999);
  }, [gruposData]);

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

  // Query para buscar productos - filtrar por grupo 999 si está disponible
  const {
    data: productosData,
    isFetching: loadingProductos,
    isFetched,
  } = useProducts({
    search: shouldFetch ? debouncedQuery : undefined,
    grupoId: grupo999?.GId, // Filtrar por grupo 999 si está disponible
    initialData,
  });

  // Filtrar productos del grupo 999 (doble verificación en frontend)
  const productos = useMemo(() => {
    const allProductos = productosData?.data || [];
    return allProductos.filter((producto) => producto.grupo.GNro === 999);
  }, [productosData]);

  // Función para manejar la búsqueda de productos
  const handleProductoSearch = useCallback((query: string) => {
    setProductoQuery(query);
    setHasUserInteracted((prev) => {
      if (!prev) return true;
      return prev;
    });
  }, []);

  // Función para abrir/cerrar el popover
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
  const handleProductoSelect = useCallback((producto: Producto) => {
    // Validar que el producto pertenezca al grupo 999
    if (producto.grupo.GNro !== 999) {
      throw new Error(
        "Only products from group 999 are allowed for manual invoices"
      );
    }
    setSelectedProducto(producto);
    setOpenProductos(false);
    // Resetear el query al producto seleccionado
    setProductoQuery(producto.CKDescripcion);
  }, []);

  return {
    productoQuery,
    openProductos,
    productos,
    loadingProductos,
    isFetched,
    hasUserInteracted,
    selectedProducto,
    handleProductoSearch,
    handleProductoSelect,
    toggleProductoPopover,
  };
};
