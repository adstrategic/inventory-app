"use client";

import { useState } from "react";
import { useSupplierActions } from "./useSupplierActions";
import type { SupplierResponse } from "../schemas/SupplierSchemas";

interface UseSupplierDeleteOptions {
  onAfterDelete?: () => void;
}

export function useSupplierDelete(options?: UseSupplierDeleteOptions) {
  const actions = useSupplierActions();

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [supplierToDelete, setSupplierToDelete] = useState<{
    id: number;
    sequence: number;
    description: string;
  } | null>(null);

  const openDeleteModal = (supplier: SupplierResponse) => {
    setSupplierToDelete({
      id: supplier.MPId,
      sequence: supplier.MPOrgSecuencia,
      description: supplier.MPDescripcion,
    });
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setSupplierToDelete(null);
  };

  const handleDeleteConfirm = async () => {
    if (!supplierToDelete) return;
    try {
      await actions.handleDelete(supplierToDelete.id, supplierToDelete.sequence, {
        onSuccess: () => {
          closeDeleteModal();
          options?.onAfterDelete?.();
        },
      });
    } catch (error) {
      // The error toast is already raised by the delete mutation's onError;
      // the modal stays open so the user can retry.
      console.error(error);
    }
  };

  return {
    isDeleteModalOpen,
    supplierToDelete,
    openDeleteModal,
    closeDeleteModal,
    handleDeleteConfirm,
    isDeleting: actions.isDeleting,
  };
}

