import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  movementsApi,
  useMovementsQueries,
} from "../services/movements.services";
import { toast } from "sonner";

interface ActualizarCostoParams {
  movimientoId: number;
  nuevoCosto: number;
}

export function useActualizarCosto() {
  const queryClient = useQueryClient();
  const queries = useMovementsQueries();

  return useMutation({
    mutationFn: ({ movimientoId, nuevoCosto }: ActualizarCostoParams) =>
      movementsApi.actualizarCostoCero(movimientoId, nuevoCosto),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detailsBySequence(),
      });

      toast.success("Cost updated successfully", {
        description: `${data.data.salidasActualizadas} subsequent exits were updated`,
      });
    },
    onError: (error: any) => {
      toast.error("Error updating cost", {
        description: error.message || "An unexpected error occurred",
      });
    },
  });
}
