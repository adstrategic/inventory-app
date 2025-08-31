import { useState } from "react";
import { useRouter } from "next/navigation";
import { Almacen } from "@/lib/api/almacenes";
import {
  useCrearAlmacen,
  useActualizarAlmacen,
  useEliminarAlmacen,
} from "./useAlmacenes";
import { useDeleteErrorHandler } from "@/hooks/useDeleteErrorHandler";
import { buildDelta } from "@/lib/api/buildDelta";

// Hook base genérico para acciones de almacenes
export const useAlmacenActions = (options?: {
  ALId?: number;
  ALNombre?: string;
}) => {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [almacenAEliminar, setAlmacenAEliminar] = useState<{
    ALId: number;
    ALNombre: string;
  } | null>(null);
  const [almacenAEditar, setAlmacenAEditar] = useState<Almacen | null>(null);

  // Mutations
  const crearMutation = useCrearAlmacen();
  const editarMutation = useActualizarAlmacen();
  const eliminarMutation = useEliminarAlmacen();

  // Hook para manejar errores de eliminación
  const { handleDeleteError, handleDeleteSuccess } = useDeleteErrorHandler({
    entityName: "warehouse",
    entityNamePlural: "warehouses",
  });

  // Función para crear almacén
  const handleCrearAlmacen = async (data: any) => {
    const result = await crearMutation.mutateAsync(data);
    if (!result) {
      throw new Error("Failed to create warehouse");
    }
    return result;
  };

  // Función para editar almacén (desde lista)
  const handleEditarAlmacenFromList = async (data: any): Promise<void> => {
    if (!almacenAEditar) {
      throw new Error("No hay almacén seleccionado para editar");
    }

    const delta = buildDelta<Almacen>(almacenAEditar, data);
    if (Object.keys(delta).length === 0) return; // nada cambió

    try {
      await editarMutation.mutateAsync({
        id: almacenAEditar.ALId,
        data: delta,
      });
      setAlmacenAEditar(null);
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error al editar almacén:", error);
      throw error;
    }
  };

  // Función para editar almacén (desde detalles)
  const handleEditarAlmacenFromDetails = async (data: any): Promise<void> => {
    if (!options?.ALId) {
      throw new Error("No warehouse ID provided for editing");
    }

    const delta = almacenAEditar
      ? buildDelta<Almacen>(almacenAEditar, data)
      : data;
    if (Object.keys(delta).length === 0) return; // nada cambió

    try {
      await editarMutation.mutateAsync({
        id: options.ALId,
        data: delta,
      });
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error al editar almacén:", error);
      throw error;
    }
  };

  // Función para eliminar almacén
  const handleEliminarAlmacen = async (): Promise<void> => {
    const almacenId = options?.ALId || almacenAEliminar?.ALId;
    const nombre = options?.ALNombre || almacenAEliminar?.ALNombre;

    if (!almacenId) {
      return;
    }

    try {
      await eliminarMutation.mutateAsync(almacenId);
      handleDeleteSuccess(nombre || "");
      setIsDeleteModalOpen(false);
      setAlmacenAEliminar(null);

      // Si estamos en la página de detalles, redirigir a la lista
      if (options?.ALId) {
        router.push("/warehouses");
      }
    } catch (error: any) {
      handleDeleteError(error);
    }
  };

  // Funciones para modales de creación
  const openCreateModal = () => {
    setAlmacenAEditar(null);
    setIsDialogOpen(true);
  };

  const closeModal = () => {
    setIsDialogOpen(false);
    setAlmacenAEditar(null);
  };

  // Funciones para modales de edición (desde lista)
  const openEditModalFromList = (almacen: Almacen) => {
    setAlmacenAEditar(almacen);
    setIsDialogOpen(true);
  };

  // Funciones para modales de edición (desde detalles)
  const openEditModalFromDetails = (almacen?: Almacen) => {
    if (almacen) {
      setAlmacenAEditar(almacen); // guarda el original para calcular el delta
    }
    setIsEditModalOpen(true);
  };
  const closeEditModal = () => {
    setIsEditModalOpen(false);
  };

  // Funciones para modales de eliminación
  const openDeleteModal = (ALId?: number, ALNombre?: string) => {
    if (ALId && ALNombre) {
      setAlmacenAEliminar({ ALId, ALNombre });
    }
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setAlmacenAEliminar(null);
  };

  return {
    // Estados
    isDialogOpen,
    isEditModalOpen,
    isDeleteModalOpen,
    almacenAEliminar,
    almacenAEditar,

    // Acciones
    handleCrearAlmacen,
    handleEditarAlmacenFromList,
    handleEditarAlmacenFromDetails,
    handleEliminarAlmacen,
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
export const useAlmacenListActions = () => {
  return useAlmacenActions();
};

// Hook específico para detalles
export const useAlmacenDetailsActions = (ALId: number, ALNombre: string) => {
  return useAlmacenActions({
    ALId,
    ALNombre,
  });
};
