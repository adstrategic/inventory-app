"use client";

import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useUnvoidInvoice } from "./useUnvoidInvoice";

interface InvoiceToUnvoid {
  id: number;
  number: number;
}

export function useInvoiceUnvoid() {
  const { toast } = useToast();
  const unvoidMutation = useUnvoidInvoice();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] =
    useState<InvoiceToUnvoid | null>(null);

  const handleUnvoid = async (
    id: number,
    razonUnvoid?: string,
  ): Promise<{ success: boolean }> => {
    try {
      await unvoidMutation.mutateAsync({ id, razonUnvoid });

      toast({
        title: "Invoice unvoided successfully",
        description:
          "The invoice status has been restored based on balance and due date.",
      });

      return { success: true };
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "An error occurred while unvoiding the invoice";
      toast({
        variant: "destructive",
        title: "Error unvoiding invoice",
        description: message,
      });
      return { success: false };
    }
  };

  const openModal = (invoice: InvoiceToUnvoid) => {
    setSelectedInvoice(invoice);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => {
      setSelectedInvoice(null);
    }, 200);
  };

  const handleConfirm = async (razonUnvoid?: string) => {
    if (!selectedInvoice) return;

    const result = await handleUnvoid(selectedInvoice.id, razonUnvoid);

    if (result.success) {
      closeModal();
    }
  };

  return {
    isModalOpen,
    selectedInvoice,
    handleUnvoid,
    handleConfirm,
    openModal,
    closeModal,
    isUnvoiding: unvoidMutation.isPending,
  };
}
