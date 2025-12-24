"use client";

import { useState } from "react";
import { useAlmacenActions } from "./useAlmacenActions";

interface UseAlmacenDeleteOptions {
  onAfterDelete?: () => void;
}

export function useAlmacenDelete(options?: UseAlmacenDeleteOptions) {
  const actions = useAlmacenActions();

  // Estado para modal de eliminación
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [almacenAEliminar, setAlmacenAEliminar] = useState<{
    id: number;
    sequence: number;
    nombre: string;
  } | null>(null);

  const openDeleteModal = (
    id: number,
    nombre: string,
    sequence: number
  ) => {
    setAlmacenAEliminar({ id, sequence, nombre });
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setAlmacenAEliminar(null);
  };

  const handleDeleteConfirm = async () => {
    if (!almacenAEliminar) return;
    try {
      await actions.handleDelete(
        almacenAEliminar.id,
        almacenAEliminar.sequence
      );
      closeDeleteModal();
      options?.onAfterDelete?.();
    } catch (error) {
      // El error ya es manejado por el toast en actions
      console.error(error);
    }
  };

  return {
    isDeleteModalOpen,
    almacenAEliminar,
    openDeleteModal,
    closeDeleteModal,
    handleDeleteConfirm,
    isDeleting: actions.isDeleting,
  };
}

