"use client";

import { useToast } from "@/hooks/use-toast";
import {
  useCrearBank,
  useActualizarBank,
  useEliminarBank,
} from "./useBanks";
import type { BankFormData } from "../schemas/bank-form-schema";
import type { ActualizarBankData } from "../schemas/bank-form-schema";

export function useBankActions() {
  const { toast } = useToast();

  const createMutation = useCrearBank();
  const updateMutation = useActualizarBank();
  const deleteMutation = useEliminarBank();

  const handleCreate = async (data: BankFormData) => {
    await createMutation.mutateAsync(data);
    toast({
      title: "Bank created successfully",
      description: "The bank has been added to the system",
    });
  };

  const handleUpdate = async (secuencia: number, data: ActualizarBankData) => {
    await updateMutation.mutateAsync({ secuencia, data });
    toast({
      title: "Bank updated successfully",
      description: "The bank has been updated successfully",
    });
  };

  const handleDelete = async (secuencia: number) => {
    try {
      await deleteMutation.mutateAsync(secuencia);
      toast({
        title: "Bank deleted successfully",
        description: "The bank has been deleted from the system",
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "An error occurred while deleting the bank";
      toast({
        variant: "destructive",
        title: "Error deleting bank",
        description: message,
      });
      throw error;
    }
  };

  return {
    handleCreate,
    handleUpdate,
    handleDelete,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isMutating: createMutation.isPending || updateMutation.isPending,
  };
}
