"use client";

import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  useDeleteDispatchOrder,
  useEmitDispatchOrder,
} from "./useDispatchOrders";
import { Factura } from "../types/server-types";
import { useDeleteFactura } from "./useFacturas";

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
export function useFacturaModal() {
  const { toast } = useToast();

  // Delete modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [facturaAEliminar, setFacturaAEliminar] = useState<{
    sequence: number;
    number: number;
  } | null>(null);

  // Emit modal state
  const [isEmitModalOpen, setIsEmitModalOpen] = useState(false);
  const [facturaAEmitir, setFacturaAEmitir] = useState<Factura | null>(null);

  // Mutations
  const deleteMutation = useDeleteFactura();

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
    setFacturaAEliminar({
      sequence,
      number,
    });
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setFacturaAEliminar(null);
  };

  const handleDeleteWithConfirmation = async () => {
    if (!facturaAEliminar) return;
    await handleDelete(facturaAEliminar.sequence);
    closeDeleteModal();
  };

  // Emit modal control functions
  const openEmitModal = (factura: Factura) => {
    setFacturaAEmitir(factura);
    setIsEmitModalOpen(true);
  };

  const closeEmitModal = () => {
    setIsEmitModalOpen(false);
    // Don't clear dispatchOrder immediately to allow for smooth modal close animation
    setTimeout(() => {
      setFacturaAEmitir(null);
    }, 200);
  };

  const handleEmitWithConfirmation = async () => {
    if (!facturaAEmitir) return;
    await handleEmit(facturaAEmitir.FGOrgSecuencia);
    closeEmitModal();
  };

  // Computed loading states
  const isDeleting = deleteMutation.isPending;
  // const isEmitting = emitFactura.isPending;

  return {
    // Delete modal state
    isDeleteModalOpen,
    facturaAEliminar,

    // Emit modal state
    isEmitModalOpen,
    facturaAEmitir,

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
    // isEmitting,
  };
}
