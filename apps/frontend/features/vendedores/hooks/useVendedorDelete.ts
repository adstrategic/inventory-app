"use client";

// React
import { useState } from "react";

// Hooks
import { useVendedorActions } from "./useVendedorActions";

interface UseVendedorDeleteOptions {
  onAfterDelete?: () => void;
}

export function useVendedorDelete(options?: UseVendedorDeleteOptions) {
  const actions = useVendedorActions();

  // Estado para modal de eliminación
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [vendedorAEliminar, setVendedorAEliminar] = useState<{
    id: number;
    descripcion: string;
  } | null>(null);

  const openDeleteModal = (id: number, descripcion: string) => {
    setVendedorAEliminar({ id, descripcion });
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setVendedorAEliminar(null);
  };

  const handleDeleteConfirm = async () => {
    if (!vendedorAEliminar) return;
    try {
      await actions.handleDelete(vendedorAEliminar.id);
      closeDeleteModal();
      options?.onAfterDelete?.();
    } catch (error) {
      // El error ya es manejado por el toast en actions
      console.error(error);
    }
  };

  return {
    isDeleteModalOpen,
    vendedorAEliminar,
    openDeleteModal,
    closeDeleteModal,
    handleDeleteConfirm,
    isDeleting: actions.isDeleting,
  };
}
