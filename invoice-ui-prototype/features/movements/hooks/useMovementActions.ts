"use client";

import { toast } from "sonner";
import {
  useCrearMovimiento,
  useCrearMovimientosBulk,
} from "./useMovements";
import type {
  MovementFormData,
  MovementFormDataSingle,
} from "../schemas/movement-form-schema";

export function useMovementActions() {
  const crearMovimientoMutation = useCrearMovimiento();
  const crearMovimientosBulkMutation = useCrearMovimientosBulk();

  const handleCrearMovimiento = async (data: MovementFormData) => {
    const result = await crearMovimientoMutation.mutateAsync(
      data as Parameters<typeof crearMovimientoMutation.mutateAsync>[0],
    );
    toast.success("Movement created successfully", {
      description: `Sequence: ${result.data.MVOrgSecuencia}`,
    });
    return result;
  };

  const handleCrearMovimientosBulk = async (payload: {
    lineas: MovementFormDataSingle[];
  }) => {
    const result = await crearMovimientosBulkMutation.mutateAsync(payload);
    const count = result.count ?? result.data?.length ?? 0;
    toast.success(
      count === 1 ? "Movement created successfully" : "Movements created successfully",
      { description: `Created ${count} movement(s).` },
    );
    return result;
  };

  return {
    handleCrearMovimiento,
    handleCrearMovimientosBulk,
    isCreating:
      crearMovimientoMutation.isPending ||
      crearMovimientosBulkMutation.isPending,
  };
}
