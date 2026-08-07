import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  catalogoGastosApi,
  useCatalogoGastosQueries,
} from "../services/expensesCatalog.services";
import type { ExpenseCatalogResponse } from "../types/server-types";
import {
  ActualizarExpenseCatalogData,
  ExpenseCatalogFormData,
} from "../schemas/expenses-catalog-form-schema";

// Hook para obtener lista de gastos
export function useExpensesCatalogs(params?: {
  page?: number;
  search?: string;
  enabled?: boolean;
  initialData?: ExpenseCatalogResponse;
}) {
  const queries = useCatalogoGastosQueries();

  return useQuery({
    queryKey: queries.keys.list(params || {}),
    queryFn: () => catalogoGastosApi.obtenerGastos(params),
    enabled: params?.enabled,
  });
}

// Hook para obtener un gasto específico
export function useExpensesCatalog(secuencia: number) {
  const queries = useCatalogoGastosQueries();

  return useQuery({
    queryKey: queries.keys.detailBySequence(secuencia),
    queryFn: () => catalogoGastosApi.obtenerGasto(secuencia),
    enabled: !!secuencia,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear gasto
export function useCrearExpensesCatalog() {
  const queryClient = useQueryClient();
  const queries = useCatalogoGastosQueries();

  return useMutation({
    mutationFn: (data: ExpenseCatalogFormData) =>
      catalogoGastosApi.crearGasto(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.all });
    },
  });
}

// Hook para actualizar gasto
export function useActualizarExpensesCatalog() {
  const queryClient = useQueryClient();
  const queries = useCatalogoGastosQueries();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: ActualizarExpenseCatalogData;
    }) => catalogoGastosApi.actualizarGasto(id, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({
        queryKey: queries.keys.detailBySequence(updated.CGOrgSecuencia),
      });
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para eliminar gasto
export function useEliminarExpensesCatalog() {
  const queryClient = useQueryClient();
  const queries = useCatalogoGastosQueries();

  return useMutation({
    mutationFn: (id: number) => catalogoGastosApi.eliminarGasto(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}
