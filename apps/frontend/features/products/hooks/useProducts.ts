import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  productosApi,
  useProductosQueries,
  useGruposQueries,
} from "../services/products.services";
import type { ProductosResponse } from "../types/server-types";
import {
  ActualizarProductoData,
  ProductFormData,
} from "../schemas/product-form-schema";

// Hook para obtener lista de productos
export function useProducts(params?: {
  page?: number;
  search?: string;
  grupoId?: number;
  grupoNro?: number;
  paisId?: number;
  excludeGrupoNro?: number;
  groupByDescription?: boolean;
  enabled?: boolean;
  initialData?: ProductosResponse;
}) {
  const queries = useProductosQueries();

  return useQuery({
    queryKey: queries.keys.list(params || {}),
    queryFn: () => productosApi.obtenerProductos(params),
  });
}

// Hook para obtener un producto específico
export function useProduct(secuencia: number) {
  const queries = useProductosQueries();

  return useQuery({
    queryKey: queries.keys.detailBySequence(secuencia),
    queryFn: () => productosApi.obtenerProducto(secuencia),
    enabled: !!secuencia,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear producto
export function useCrearProducto() {
  const queryClient = useQueryClient();
  const queries = useProductosQueries();

  return useMutation({
    mutationFn: (data: ProductFormData) => productosApi.crearProducto(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.all });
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
    onSuccess: (updated) => {
      queryClient.invalidateQueries({
        queryKey: queries.keys.detailBySequence(updated.CKOrgSecuencia),
      });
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
