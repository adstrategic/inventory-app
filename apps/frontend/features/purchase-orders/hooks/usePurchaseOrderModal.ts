"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useDeletePurchaseOrder } from "./usePurchaseOrders";

interface DeleteTarget {
  sequence: number;
  number: number;
}

/**
 * Encapsulates the purchase-order list delete-confirmation modal: target state,
 * the delete mutation, toasts, and loading flag. Mirrors useDispatchOrderModal
 * (delete-only — purchase orders have no list-level emit action).
 */
export function usePurchaseOrderModal() {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [target, setTarget] = useState<DeleteTarget | null>(null);

  const deleteMutation = useDeletePurchaseOrder();

  const openDeleteModal = (t: DeleteTarget) => {
    setTarget(t);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setTarget(null);
  };

  const handleDeleteWithConfirmation = async () => {
    if (!target) return;
    try {
      await deleteMutation.mutateAsync(target.sequence);
      toast.success("Purchase order deleted");
    } catch (error: any) {
      toast.error(error?.message || "Failed to delete purchase order");
    } finally {
      closeDeleteModal();
    }
  };

  return {
    isDeleteModalOpen,
    target,
    openDeleteModal,
    closeDeleteModal,
    handleDeleteWithConfirmation,
    isDeleting: deleteMutation.isPending,
  };
}
