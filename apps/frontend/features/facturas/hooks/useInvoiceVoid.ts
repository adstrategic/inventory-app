"use client";

import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useVoidInvoice } from "./useVoidInvoice";

interface InvoiceToVoid {
  id: number;
  number: number;
  /** Billed from a dispatch order: voiding returns its inventory. */
  fromDispatchOrder?: boolean;
}

export function useInvoiceVoid() {
  const { toast } = useToast();
  const voidMutation = useVoidInvoice();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceToVoid | null>(
    null,
  );

  const handleVoid = async (
    id: number,
    razonVoid?: string,
  ): Promise<{ success: boolean }> => {
    try {
      await voidMutation.mutateAsync({ id, razonVoid });

      toast({
        title: "Invoice voided successfully",
        description: "The invoice has been marked as voided.",
      });

      return { success: true };
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "An error occurred while voiding the invoice";
      toast({
        variant: "destructive",
        title: "Error voiding invoice",
        description: message,
      });
      return { success: false };
    }
  };

  const openModal = (invoice: InvoiceToVoid) => {
    setSelectedInvoice(invoice);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => {
      setSelectedInvoice(null);
    }, 200);
  };

  const handleConfirm = async (razonVoid?: string) => {
    if (!selectedInvoice) return;

    const result = await handleVoid(selectedInvoice.id, razonVoid);

    if (result.success) {
      closeModal();
    }
  };

  return {
    isModalOpen,
    selectedInvoice,
    handleVoid,
    handleConfirm,
    openModal,
    closeModal,
    isVoiding: voidMutation.isPending,
  };
}
