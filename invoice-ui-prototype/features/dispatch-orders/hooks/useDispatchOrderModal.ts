"use client";

import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  useDeleteDispatchOrder,
  useEmitDispatchOrder,
} from "./useDispatchOrders";
import { DispatchOrder } from "../types/server-types";

/**
 * Custom hook that encapsulates dispatch order modal and action logic:
 * - Delete modal state management
 * - Emit confirmation modal state management
 * - Mutation logic for delete and emit
 * - Toast notifications
 * - Success callbacks
 *
 * Note: Form uses separate pages, not modals
 *
 * @example
 * ```tsx
 * const dispatchOrderModal = useDispatchOrderModal();
 *
 * // In your component:
 * <Button onClick={() => dispatchOrderModal.openEmitModal(dispatchOrder)}>Emit</Button>
 * <Button onClick={() => dispatchOrderModal.openDeleteModal(dispatchOrder)}>Delete</Button>
 *
 * <ConfirmEmitModal
 *   isOpen={dispatchOrderModal.isEmitModalOpen}
 *   onClose={dispatchOrderModal.closeEmitModal}
 *   onConfirm={dispatchOrderModal.handleEmitWithConfirmation}
 *   dispatchOrder={dispatchOrderModal.dispatchOrderAEmitir}
 *   isEmitting={dispatchOrderModal.isEmitting}
 * />
 * ```
 */
export function useDispatchOrderModal() {
  const { toast } = useToast();

  // Delete modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [dispatchOrderAEliminar, setDispatchOrderAEliminar] = useState<{
    sequence: number;
    number: number;
  } | null>(null);

  // Emit modal state
  const [isEmitModalOpen, setIsEmitModalOpen] = useState(false);
  const [dispatchOrderAEmitir, setDispatchOrderAEmitir] =
    useState<DispatchOrder | null>(null);

  // Mutations
  const deleteMutation = useDeleteDispatchOrder();
  const emitMutation = useEmitDispatchOrder();

  // Handle dispatch order deletion
  const handleDelete = async (sequence: number) => {
    try {
      await deleteMutation.mutateAsync(sequence);

      toast({
        title: "Dispatch order deleted successfully",
        description: "The dispatch order has been deleted successfully",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error deleting dispatch order",
        description:
          error.message ||
          "An error occurred while deleting the dispatch order",
      });
    }
  };

  // Handle dispatch order emission
  const handleEmit = async (id: number) => {
    // try {
    //   await emitMutation.mutateAsync(id);
    //   toast({
    //     title: "Dispatch order emitted successfully",
    //     description:
    //       "The dispatch order has been emitted and inventory has been updated",
    //   });
    // } catch (error: any) {
    //   toast({
    //     variant: "destructive",
    //     title: "Error emitting dispatch order",
    //     description:
    //       error.message ||
    //       "An error occurred while emitting the dispatch order",
    //   });
    //   throw error;
    // }
  };

  // Delete modal control functions
  const openDeleteModal = ({
    sequence,
    number,
  }: {
    sequence: number;
    number: number;
  }) => {
    setDispatchOrderAEliminar({
      sequence,
      number,
    });
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setDispatchOrderAEliminar(null);
  };

  const handleDeleteWithConfirmation = async () => {
    if (!dispatchOrderAEliminar) return;
    await handleDelete(dispatchOrderAEliminar.sequence);
    closeDeleteModal();
  };

  // Emit modal control functions
  const openEmitModal = (dispatchOrder: DispatchOrder) => {
    setDispatchOrderAEmitir(dispatchOrder);
    setIsEmitModalOpen(true);
  };

  const closeEmitModal = () => {
    setIsEmitModalOpen(false);
    // Don't clear dispatchOrder immediately to allow for smooth modal close animation
    setTimeout(() => {
      setDispatchOrderAEmitir(null);
    }, 200);
  };

  const handleEmitWithConfirmation = async () => {
    if (!dispatchOrderAEmitir) return;
    await handleEmit(dispatchOrderAEmitir.DOGOrgSecuencia);
    closeEmitModal();
  };

  // Computed loading states
  const isDeleting = deleteMutation.isPending;
  const isEmitting = emitMutation.isPending;

  return {
    // Delete modal state
    isDeleteModalOpen,
    dispatchOrderAEliminar,

    // Emit modal state
    isEmitModalOpen,
    dispatchOrderAEmitir,

    // Handlers
    handleDelete,
    handleEmit,
    handleDeleteWithConfirmation,
    handleEmitWithConfirmation,

    // Delete modal controls
    openDeleteModal,
    closeDeleteModal,

    // Emit modal controls
    openEmitModal,
    closeEmitModal,

    // Loading states
    isDeleting,
    isEmitting,
  };
}
