"use client";

import { useState } from "react";
import { useEliminarProducto } from "./useProducts";
import { useDeleteErrorHandler } from "@/hooks/useDeleteErrorHandler";
import { useRouter } from "next/navigation";

interface UseProductDeleteOptions {
  onAfterDelete?: () => void;
  redirectOnDelete?: boolean;
}

export function useProductDelete(options?: UseProductDeleteOptions) {
  const router = useRouter();
  const deleteMutation = useEliminarProducto();

  // Estado para modal de eliminación
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productoAEliminar, setProductoAEliminar] = useState<{
    CKId: number;
    CKDescripcion: string;
  } | null>(null);

  // Hook para manejar errores de eliminación
  const { handleDeleteError, handleDeleteSuccess } = useDeleteErrorHandler({
    entityName: "product",
    entityNamePlural: "products",
  });

  const openDeleteModal = (CKId: number, CKDescripcion: string) => {
    setProductoAEliminar({ CKId, CKDescripcion });
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setProductoAEliminar(null);
  };

  const handleDeleteConfirm = async () => {
    if (!productoAEliminar) return;
    try {
      await deleteMutation.mutateAsync(productoAEliminar.CKId);
      handleDeleteSuccess(productoAEliminar.CKDescripcion);
      closeDeleteModal();
      options?.onAfterDelete?.();

      if (options?.redirectOnDelete) {
        router.push("/catalog");
      }
    } catch (error: any) {
      handleDeleteError(error);
    }
  };

  return {
    isDeleteModalOpen,
    productoAEliminar,
    openDeleteModal,
    closeDeleteModal,
    handleDeleteConfirm,
    isDeleting: deleteMutation.isPending,
  };
}
