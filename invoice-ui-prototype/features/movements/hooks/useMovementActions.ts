"use client";

import { toast } from "sonner";
import { useCrearMovimiento } from "./useMovements";
import type { MovementFormData } from "../schemas/movement-form-schema";

export function useMovementActions() {
  // Mutations
  const crearMovimientoMutation = useCrearMovimiento();

  // Función para crear movimiento
  const handleCrearMovimiento = async (data: MovementFormData) => {
    const result = await crearMovimientoMutation.mutateAsync(data);

    toast.success("Movement created successfully", {
      description: `Sequence: ${result.data.MVOrgSecuencia}`,
    });

    return result;
  };

  return {
    // Acciones
    handleCrearMovimiento,
    isCreating: crearMovimientoMutation.isPending,
  };
}
