import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  productosApi,
  useProductosQueries,
  type CrearProductoData,
  type ActualizarProductoData,
} from "@/lib/api/productos";

// Hook para obtener lista de productos
export function useProducts(params?: {
  page?: number;
  limit?: number;
  search?: string;
  grupoId?: number;
}) {
  const queries = useProductosQueries();

  return useQuery({
    queryKey: queries.keys.list(params || {}),
    queryFn: () => productosApi.obtenerProductos(params),
  });
}

// Hook para obtener un producto específico
export function useProduct(id: number) {
  const queries = useProductosQueries();

  return useQuery({
    queryKey: queries.keys.detail(id),
    queryFn: () => productosApi.obtenerProducto(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear producto
export function useCrearProducto() {
  const queryClient = useQueryClient();
  const queries = useProductosQueries();

  return useMutation({
    mutationFn: (data: CrearProductoData) => productosApi.crearProducto(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para actualizar producto
export function useActualizarProducto() {
  const queryClient = useQueryClient();
  const queries = useProductosQueries();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ActualizarProductoData }) =>
      productosApi.actualizarProducto(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queries.keys.detail(id) });
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para eliminar producto
export function useEliminarProducto() {
  const queryClient = useQueryClient();
  const queries = useProductosQueries();

  return useMutation({
    mutationFn: (id: number) => productosApi.eliminarProducto(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}
