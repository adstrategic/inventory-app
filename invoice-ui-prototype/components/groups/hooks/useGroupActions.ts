import { useState } from "react";
import { Grupo } from "@/lib/api/groups";
import {
  useCrearGrupo,
  useActualizarGrupo,
  useEliminarGrupo,
} from "./useGroups";
import { useDeleteErrorHandler } from "@/hooks/useDeleteErrorHandler";

export const useGroupActions = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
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
    try {
      const result = await crearMutation.mutateAsync(data);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error };
    }
  };

  // Función para editar grupo
  const handleEditarGrupo = async (data: any) => {
    if (!grupoAEditar) {
      throw new Error("No group selected for editing");
    }

    try {
      const result = await editarMutation.mutateAsync({
        id: grupoAEditar.nro,
        data,
      });
      setGrupoAEditar(null);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error };
    }
  };

  // Función para eliminar grupo
  const handleEliminarGrupo = async (id: number, descripcion: string) => {
    if (!confirm(`Delete group "${descripcion}"?`)) {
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
  const openEditModal = (grupo: Grupo) => {
    setGrupoAEditar(grupo);
    setIsDialogOpen(true);
  };

  // Función para cerrar el modal
  const closeModal = () => {
    setIsDialogOpen(false);
    setGrupoAEditar(null);
  };

  // Función para abrir el modal de creación
  const openCreateModal = () => {
    setGrupoAEditar(null);
    setIsDialogOpen(true);
  };

  return {
    // Estado
    isDialogOpen,
    grupoAEditar,

    // Acciones
    handleCrearGrupo,
    handleEditarGrupo,
    handleEliminarGrupo,
    openEditModal,
    openCreateModal,
    closeModal,

    // Estados de loading
    isCreating: crearMutation.isPending,
    isUpdating: editarMutation.isPending,
    isDeleting: eliminarMutation.isPending,
  };
};
