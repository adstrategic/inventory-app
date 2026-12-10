"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import type { TipoPago } from "@/features/facturas/types/server-types";
import { useCreateFacturaFromDispatchOrder } from "./useDispatchOrders";
import { DispatchOrder } from "../types/server-types";

/**
 * Custom hook that encapsulates dispatch order to invoice conversion logic:
 * - Modal state management
 * - Mutation logic for creating invoice from dispatch order
 * - Toast notifications
 * - Navigation to invoice details page
 *
 * @example
 * ```tsx
 * const invoiceConversion = useDispatchOrderToInvoice();
 *
 * // In your component:
 * <Button onClick={() => invoiceConversion.openModal(dispatchOrder)}>
 *   Convert to Invoice
 * </Button>
 *
 * <DispatchOrderToInvoiceModal
 *   isOpen={invoiceConversion.isModalOpen}
 *   onClose={invoiceConversion.closeModal}
 *   onConfirm={invoiceConversion.handleConfirm}
 *   dispatchOrder={invoiceConversion.selectedDispatchOrder}
 *   isCreating={invoiceConversion.isCreating}
 * />
 * ```
 */
export function useDispatchOrderToInvoice() {
  const router = useRouter();
  const { toast } = useToast();
  const createFacturaMutation = useCreateFacturaFromDispatchOrder();

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDispatchOrder, setSelectedDispatchOrder] =
    useState<DispatchOrder | null>(null);

  // Handle invoice creation
  const handleCreateInvoice = async (
    dispatchOrderId: number,
    diasParaVencimiento: number,
    pago: TipoPago,
    emails?: string[],
    sendEmail = true,
  ): Promise<{ success: boolean }> => {
    try {
      const result = await createFacturaMutation.mutateAsync({
        dispatchOrderId,
        diasParaVencimiento,
        pago,
        emails,
        sendEmail,
      });

      toast({
        title: "Invoice created successfully",
        description: sendEmail
          ? "The dispatch order has been converted to an invoice"
          : "The invoice was created without emailing the client",
      });

      // Navigate to invoice details page
      router.push(`/invoices/${result.FGOrgSecuencia}`);
      return { success: true };
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error creating invoice",
        description:
          error.message ||
          "An error occurred while converting the dispatch order to an invoice",
      });
      return { success: false };
    }
  };

  // Modal control functions
  const openModal = (dispatchOrder: DispatchOrder) => {
    setSelectedDispatchOrder(dispatchOrder);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    // Don't clear dispatchOrder immediately to allow for smooth modal close animation
    setTimeout(() => {
      setSelectedDispatchOrder(null);
    }, 200);
  };

  const handleConfirm = async (
    diasParaVencimiento: number,
    pago: TipoPago,
    emails?: string[],
    sendEmail = true,
  ) => {
    if (!selectedDispatchOrder) return;

    const result = await handleCreateInvoice(
      selectedDispatchOrder.DOGId,
      diasParaVencimiento,
      pago,
      emails,
      sendEmail,
    );

    if (result.success) {
      closeModal();
    }
  };

  // Computed loading state
  const isCreating = createFacturaMutation.isPending;

  return {
    // Modal state
    isModalOpen,
    selectedDispatchOrder,

    // Handlers
    handleCreateInvoice,
    handleConfirm,

    // Modal controls
    openModal,
    closeModal,

    // Loading state
    isCreating,
  };
}
