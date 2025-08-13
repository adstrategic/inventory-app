import { useState } from "react";
import { useRouter } from "next/navigation";
import { Grupo } from "@/lib/api/groups";
import {
  useCrearGrupo,
  useActualizarGrupo,
  useEliminarGrupo,
} from "./useGroups";
import { useDeleteErrorHandler } from "@/hooks/useDeleteErrorHandler";
import { buildDelta } from "@/lib/api/buildDelta";

// Hook base genérico para acciones de grupos
export const useGroupActions = (options?: {
  groupId?: number;
  description?: string;
}) => {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [grupoAEliminar, setGrupoAEliminar] = useState<{
    GId: number;
    GDescripcion: string;
  } | null>(null);
  const [grupoAEditar, setGrupoAEditar] = useState<Grupo | null>(null);

  // Mutations
  const crearMutation = useCrearGrupo();
  const editarMutation = useActualizarGrupo();
  const eliminarMutation = useEliminarGrupo();

  // Hook para manejar errores de eliminación
  const { handleDeleteError, handleDeleteSuccess } = useDeleteErrorHandler({
    entityName: "group",
    entityNamePlural: "groups",
  });

  // Función para crear grupo
  const handleCrearGrupo = async (data: any) => {
    const result = await crearMutation.mutateAsync(data);
    if (!result) {
      throw new Error("Failed to create group");
    }
    return result;
  };

  // Función para editar grupo (desde lista)
  const handleEditarGrupoFromList = async (data: any): Promise<void> => {
    if (!grupoAEditar) {
      throw new Error("No hay grupo seleccionado para editar");
    }

    const delta = buildDelta<Grupo>(grupoAEditar, data);
    if (Object.keys(delta).length === 0) return; // nada cambió

    try {
      await editarMutation.mutateAsync({
        id: grupoAEditar.GId,
        data: delta,
      });
      setGrupoAEditar(null);
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error al editar grupo:", error);
      throw error;
    }
  };

  // Función para editar grupo (desde detalles)
  const handleEditarGrupoFromDetails = async (data: any): Promise<void> => {
    if (!options?.groupId) {
      throw new Error("No group ID provided for editing");
    }

    const delta = grupoAEditar ? buildDelta<Grupo>(grupoAEditar, data) : data;
    if (Object.keys(delta).length === 0) return; // nada cambió

    try {
      await editarMutation.mutateAsync({
        id: options.groupId,
        data: delta,
      });
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error al editar grupo:", error);
      throw error;
    }
  };

  // Función para eliminar grupo
  const handleEliminarGrupo = async (): Promise<void> => {
    const groupId = options?.groupId ? options.groupId : grupoAEliminar?.GId;
    const description = options?.description || grupoAEliminar?.GDescripcion;

    if (!groupId) {
      return;
    }

    try {
      await eliminarMutation.mutateAsync(groupId);
      handleDeleteSuccess(description || "");
      setIsDeleteModalOpen(false);
      setGrupoAEliminar(null);

      // Si estamos en la página de detalles, redirigir a la lista
      if (options?.groupId) {
        router.push("/inventory-groups");
      }
    } catch (error: any) {
      handleDeleteError(error);
    }
  };

  // Funciones para modales de creación
  const openCreateModal = () => {
    setGrupoAEditar(null);
    setIsDialogOpen(true);
  };

  const closeModal = () => {
    setIsDialogOpen(false);
    setGrupoAEditar(null);
  };

  // Funciones para modales de edición (desde lista)
  const openEditModalFromList = (grupo: Grupo) => {
    setGrupoAEditar(grupo);
    setIsDialogOpen(true);
  };

  // Funciones para modales de edición (desde detalles)
  const openEditModalFromDetails = (grupo?: Grupo) => {
    if (grupo) {
      setGrupoAEditar(grupo); // guarda el original para calcular el delta
    }
    setIsEditModalOpen(true);
  };
  const closeEditModal = () => {
    setIsEditModalOpen(false);
  };

  // Funciones para modales de eliminación
  const openDeleteModal = (GId?: number, GDescripcion?: string) => {
    if (GId && GDescripcion) {
      setGrupoAEliminar({ GId, GDescripcion });
    }
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setGrupoAEliminar(null);
  };

  return {
    // Estados
    isDialogOpen,
    isEditModalOpen,
    isDeleteModalOpen,
    grupoAEliminar,
    grupoAEditar,

    // Acciones
    handleCrearGrupo,
    handleEditarGrupoFromList,
    handleEditarGrupoFromDetails,
    handleEliminarGrupo,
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
export const useGroupListActions = () => {
  return useGroupActions();
};

// Hook específico para detalles
export const useGroupDetailsActions = (
  groupId: number,
  description: string
) => {
  return useGroupActions({
    groupId,
    description,
  });
};
