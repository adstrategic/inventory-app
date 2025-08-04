import { useState } from "react";
import { Unidad } from "@/lib/api/unidades";
import {
  useCrearUnidad,
  useActualizarUnidad,
  useEliminarUnidad,
} from "./useUnits";
import { useDeleteErrorHandler } from "@/hooks/useDeleteErrorHandler";

export const useUnitActions = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [unidadAEditar, setUnidadAEditar] = useState<Unidad | null>(null);

  // Hook para manejar errores de eliminación
  const { handleDeleteError, handleDeleteSuccess } = useDeleteErrorHandler({
    entityName: "unidad",
    entityNamePlural: "unidades",
  });

  // Mutations
  const crearMutation = useCrearUnidad();
  const editarMutation = useActualizarUnidad();
  const eliminarMutation = useEliminarUnidad();

  // Función para crear unidad
  const handleCrearUnidad = async (data: any) => {
    try {
      const result = await crearMutation.mutateAsync(data);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error };
    }
  };

  // Función para editar unidad
  const handleEditarUnidad = async (data: any) => {
    if (!unidadAEditar) {
      throw new Error("No unit selected for editing");
    }

    try {
      const result = await editarMutation.mutateAsync({
        id: unidadAEditar.id,
        data,
      });
      setUnidadAEditar(null);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error };
    }
  };

  // Función para eliminar unidad
  const handleEliminarUnidad = async (id: number, descripcion: string) => {
    if (!confirm(`¿Eliminar unidad "${descripcion}"?`)) {
      return { success: false, cancelled: true };
    }

    try {
      await eliminarMutation.mutateAsync(id);
      handleDeleteSuccess(descripcion);
      return { success: true };
    } catch (error: any) {
      handleDeleteError(error);
      return { success: false, error };
    }
  };

  // Función para abrir el modal de edición
  const openEditModal = (unidad: Unidad) => {
    setUnidadAEditar(unidad);
    setIsDialogOpen(true);
  };

  // Función para cerrar el modal
  const closeModal = () => {
    setIsDialogOpen(false);
    setUnidadAEditar(null);
  };

  // Función para abrir el modal de creación
  const openCreateModal = () => {
    setUnidadAEditar(null);
    setIsDialogOpen(true);
  };

  return {
    // Estado
    isDialogOpen,
    unidadAEditar,

    // Acciones
    handleCrearUnidad,
    handleEditarUnidad,
    handleEliminarUnidad,
    openEditModal,
    openCreateModal,
    closeModal,

    // Estados de loading
    isCreating: crearMutation.isPending,
    isUpdating: editarMutation.isPending,
    isDeleting: eliminarMutation.isPending,
  };
};
