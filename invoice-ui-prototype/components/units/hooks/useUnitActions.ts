import { useState } from "react";
import { useRouter } from "next/navigation";
import { Unidad } from "@/lib/api/unidades";
import {
  useCrearUnidad,
  useActualizarUnidad,
  useEliminarUnidad,
} from "./useUnits";
import { useDeleteErrorHandler } from "@/hooks/useDeleteErrorHandler";

// Hook base genérico para acciones de unidades
export const useUnitActions = (options?: {
  UMId?: number;
  UMDescripcion?: string;
}) => {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [unidadAEliminar, setUnidadAEliminar] = useState<{
    UMId: number;
    UMDescripcion: string;
  } | null>(null);
  const [unidadAEditar, setUnidadAEditar] = useState<Unidad | null>(null);

  // Mutations
  const crearMutation = useCrearUnidad();
  const editarMutation = useActualizarUnidad();
  const eliminarMutation = useEliminarUnidad();

  // Hook para manejar errores de eliminación
  const { handleDeleteError, handleDeleteSuccess } = useDeleteErrorHandler({
    entityName: "unit",
    entityNamePlural: "units",
  });

  // Función para crear unidad
  const handleCrearUnidad = async (data: any) => {
    const result = await crearMutation.mutateAsync(data);
    if (!result) {
      throw new Error("Failed to create unit");
    }
    return result;
  };

  // Función para editar unidad (desde lista)
  const handleEditarUnidadFromList = async (data: any): Promise<void> => {
    if (!unidadAEditar) {
      throw new Error("No hay unidad seleccionada para editar");
    }

    try {
      await editarMutation.mutateAsync({
        id: unidadAEditar.UMId,
        data,
      });
      setUnidadAEditar(null);
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error al editar unidad:", error);
      throw error;
    }
  };

  // Función para editar unidad (desde detalles)
  const handleEditarUnidadFromDetails = async (data: any): Promise<void> => {
    if (!options?.UMId) {
      throw new Error("No unit ID provided for editing");
    }

    try {
      await editarMutation.mutateAsync({
        id: options.UMId,
        data,
      });
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error al editar unidad:", error);
      throw error;
    }
  };

  // Función para eliminar unidad
  const handleEliminarUnidad = async (): Promise<void> => {
    const unitId = options?.UMId || unidadAEliminar?.UMId;
    const description =
      options?.UMDescripcion || unidadAEliminar?.UMDescripcion;

    if (!unitId) {
      return;
    }

    try {
      await eliminarMutation.mutateAsync(unitId);
      handleDeleteSuccess(description || "");
      setIsDeleteModalOpen(false);
      setUnidadAEliminar(null);

      // Si estamos en la página de detalles, redirigir a la lista
      if (options?.UMId) {
        router.push("/measurement-types");
      }
    } catch (error: any) {
      handleDeleteError(error);
    }
  };

  // Funciones para modales de creación
  const openCreateModal = () => {
    setUnidadAEditar(null);
    setIsDialogOpen(true);
  };

  const closeModal = () => {
    setIsDialogOpen(false);
    setUnidadAEditar(null);
  };

  // Funciones para modales de edición (desde lista)
  const openEditModalFromList = (unidad: Unidad) => {
    setUnidadAEditar(unidad);
    setIsDialogOpen(true);
  };

  // Funciones para modales de edición (desde detalles)
  const openEditModalFromDetails = () => {
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
  };

  // Funciones para modales de eliminación
  const openDeleteModal = (UMId?: number, UMDescripcion?: string) => {
    if (UMId && UMDescripcion) {
      setUnidadAEliminar({ UMId, UMDescripcion });
    }
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setUnidadAEliminar(null);
  };

  return {
    // Estados
    isDialogOpen,
    isEditModalOpen,
    isDeleteModalOpen,
    unidadAEliminar,
    unidadAEditar,

    // Acciones
    handleCrearUnidad,
    handleEditarUnidadFromList,
    handleEditarUnidadFromDetails,
    handleEliminarUnidad,
    openCreateModal,
    closeModal,
    openEditModalFromList,
    openEditModalFromDetails,
    closeEditModal,
    openDeleteModal,
    closeDeleteModal,

    // Estados de loading
    isCreating: crearMutation.isPending,
    isUpdating: editarMutation.isPending,
    isDeleting: eliminarMutation.isPending,
  };
};

// Hook específico para listas
export const useUnitListActions = () => {
  return useUnitActions();
};

// Hook específico para detalles
export const useUnitDetailsActions = (UMId: number, UMDescripcion: string) => {
  return useUnitActions({
    UMId,
    UMDescripcion,
  });
};
