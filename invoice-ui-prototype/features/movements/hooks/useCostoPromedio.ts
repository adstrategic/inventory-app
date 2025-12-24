import { useQuery } from "@tanstack/react-query";
import {
  movementsApi,
  useMovementsQueries,
} from "../services/movements.services";

interface CostoPromedioParams {
  productoId?: number;
  almacenId?: number;
}

/**
 * Hook para obtener el costo promedio de un producto en un almacén
 *
 * @param productoId - ID del producto
 * @param almacenId - ID del almacén
 *
 * @returns Query con el costo promedio
 */
export const useCostoPromedio = ({
  productoId,
  almacenId,
}: CostoPromedioParams) => {
  const queries = useMovementsQueries();
  const shouldFetch = productoId && almacenId;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queries.keys.costoPromedio(productoId, almacenId),
    queryFn: async () => {
      if (!productoId || !almacenId) {
        return 0;
      }
      return movementsApi.obtenerCostoPromedio(productoId, almacenId);
    },
    enabled: !!shouldFetch,
    staleTime: 5 * 60 * 1000, // 5 minutos
    retry: 2,
  });

  return {
    costoPromedio: data || 0,
    isLoading,
    error,
    refetch,
  };
};
