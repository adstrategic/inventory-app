"use client";

import { useState } from "react";
import { useEliminarExpensesCatalog } from "./useExpensesCatalogs";
import { useDeleteErrorHandler } from "@/hooks/useDeleteErrorHandler";
import { useRouter } from "next/navigation";

interface UseExpensesCatalogDeleteOptions {
  onAfterDelete?: () => void;
  redirectOnDelete?: boolean;
}

export function useExpensesCatalogDelete(
  options?: UseExpensesCatalogDeleteOptions,
) {
  const router = useRouter();
  const deleteMutation = useEliminarExpensesCatalog();

  // Estado para modal de eliminación
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [gastoAEliminar, setGastoAEliminar] = useState<{
    CGId: number;
    CGDescripcion: string;
  } | null>(null);

  // Hook para manejar errores de eliminación
  const { handleDeleteError, handleDeleteSuccess } = useDeleteErrorHandler({
    entityName: "expense",
    entityNamePlural: "expenses",
  });

  const openDeleteModal = (CGId: number, CGDescripcion: string) => {
    setGastoAEliminar({ CGId, CGDescripcion });
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setGastoAEliminar(null);
  };

  const handleDeleteConfirm = async () => {
    if (!gastoAEliminar) return;
    try {
      await deleteMutation.mutateAsync(gastoAEliminar.CGId);
      handleDeleteSuccess(gastoAEliminar.CGDescripcion);
      closeDeleteModal();
      options?.onAfterDelete?.();

      if (options?.redirectOnDelete) {
        router.push("/expense-catalog");
      }
    } catch (error: any) {
      handleDeleteError(error);
    }
  };

  return {
    isDeleteModalOpen,
    gastoAEliminar,
    openDeleteModal,
    closeDeleteModal,
    handleDeleteConfirm,
    isDeleting: deleteMutation.isPending,
  };
}
