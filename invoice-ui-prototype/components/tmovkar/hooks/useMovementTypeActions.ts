import { useState } from "react";
import { useRouter } from "next/navigation";
import { TipoMovimiento } from "@/lib/api/tmovkar";
import {
  useCrearTipoMovimiento,
  useActualizarTipoMovimiento,
  useEliminarTipoMovimiento,
} from "./useTmovkar";
import { useDeleteErrorHandler } from "@/hooks/useDeleteErrorHandler";
import { buildDelta } from "@/lib/api/buildDelta";

// Hook base genérico para acciones de tipos de movimiento
export const useMovementTypeActions = (options?: {
  tipoMovimientoId?: number;
  descripcion?: string;
}) => {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [tipoMovimientoAEliminar, setTipoMovimientoAEliminar] = useState<{
    TId: number;
    TDescripcion: string;
  } | null>(null);
  const [tipoMovimientoAEditar, setTipoMovimientoAEditar] =
    useState<TipoMovimiento | null>(null);

  // Mutations
  const crearMutation = useCrearTipoMovimiento();
  const editarMutation = useActualizarTipoMovimiento();
  const eliminarMutation = useEliminarTipoMovimiento();

  // Hook para manejar errores de eliminación
  const { handleDeleteError, handleDeleteSuccess } = useDeleteErrorHandler({
    entityName: "movement type",
    entityNamePlural: "movement types",
  });

  // Función para crear tipo de movimiento
  const handleCrearTipoMovimiento = async (data: any) => {
    const result = await crearMutation.mutateAsync(data);
    if (!result) {
      throw new Error("Failed to create movement type");
    }
    return result;
  };

  // Función para editar tipo de movimiento (desde lista)
  const handleEditarTipoMovimientoFromList = async (
    data: any
  ): Promise<void> => {
    if (!tipoMovimientoAEditar) {
      throw new Error("No hay tipo de movimiento seleccionado para editar");
    }

    const delta = buildDelta<TipoMovimiento>(tipoMovimientoAEditar, data);
    if (Object.keys(delta).length === 0) return; // nada cambió

    try {
      await editarMutation.mutateAsync({
        id: tipoMovimientoAEditar.TId,
        data: delta,
      });
      setTipoMovimientoAEditar(null);
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error al editar tipo de movimiento:", error);
      throw error;
    }
  };

  // Función para editar tipo de movimiento (desde detalles)
  const handleEditarTipoMovimientoFromDetails = async (
    data: any
  ): Promise<void> => {
    if (!options?.tipoMovimientoId) {
      throw new Error("No movement type ID provided for editing");
    }

    const delta = tipoMovimientoAEditar
      ? buildDelta<TipoMovimiento>(tipoMovimientoAEditar, data)
      : data;
    if (Object.keys(delta).length === 0) return; // nada cambió

    try {
      await editarMutation.mutateAsync({
        id: options.tipoMovimientoId,
        data: delta,
      });
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error al editar tipo de movimiento:", error);
      throw error;
    }
  };

  // Función para eliminar tipo de movimiento
  const handleEliminarTipoMovimiento = async (): Promise<void> => {
    const tipoMovimientoId = options?.tipoMovimientoId
      ? options.tipoMovimientoId
      : tipoMovimientoAEliminar?.TId;
    const descripcion =
      options?.descripcion || tipoMovimientoAEliminar?.TDescripcion;

    if (!tipoMovimientoId) {
      return;
    }

    try {
      await eliminarMutation.mutateAsync(tipoMovimientoId);
      handleDeleteSuccess(descripcion || "");
      setIsDeleteModalOpen(false);
      setTipoMovimientoAEliminar(null);

      // Si estamos en la página de detalles, redirigir a la lista
      if (options?.tipoMovimientoId) {
        router.push("/movement-types");
      }
    } catch (error: any) {
      handleDeleteError(error);
    }
  };

  // Funciones para modales de creación
  const openCreateModal = () => {
    setTipoMovimientoAEditar(null);
    setIsDialogOpen(true);
  };

  const closeModal = () => {
    setIsDialogOpen(false);
    setTipoMovimientoAEditar(null);
  };

  // Funciones para modales de edición (desde lista)
  const openEditModalFromList = (tipoMovimiento: TipoMovimiento) => {
    setTipoMovimientoAEditar(tipoMovimiento);
    setIsDialogOpen(true);
  };

  // Funciones para modales de edición (desde detalles)
  const openEditModalFromDetails = (tipoMovimiento?: TipoMovimiento) => {
    if (tipoMovimiento) {
      setTipoMovimientoAEditar(tipoMovimiento); // guarda el original para calcular el delta
    }
    setIsEditModalOpen(true);
  };
  const closeEditModal = () => {
    setIsEditModalOpen(false);
  };

  // Funciones para modales de eliminación
  const openDeleteModal = (TId?: number, TDescripcion?: string) => {
    if (TId && TDescripcion) {
      setTipoMovimientoAEliminar({ TId, TDescripcion });
    }
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setTipoMovimientoAEliminar(null);
  };

  return {
    // Estados
    isDialogOpen,
    isEditModalOpen,
    isDeleteModalOpen,
    tipoMovimientoAEliminar,
    tipoMovimientoAEditar,

    // Acciones
    handleCrearTipoMovimiento,
    handleEditarTipoMovimientoFromList,
    handleEditarTipoMovimientoFromDetails,
    handleEliminarTipoMovimiento,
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
export const useMovementTypeListActions = () => {
  return useMovementTypeActions();
};

// Hook específico para detalles
export const useMovementTypeDetailsActions = (
  tipoMovimientoId: number,
  descripcion: string
) => {
  return useMovementTypeActions({
    tipoMovimientoId,
    descripcion,
  });
};
