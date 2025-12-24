import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import {
  useFactura,
  useCreateFactura,
  useUpdateFactura,
  useEmitFactura,
} from "../../hooks/useFacturas";
import type {
  CreateFacturaData,
  UpdateFacturaData,
} from "../../schemas/factura-schema";
import type { Factura } from "../../types/server-types";

interface UseFacturaActionsOptions {
  mode: "create" | "edit" | "emit";
  factura?: Factura;
}

/**
 * Encapsula todos los efectos secundarios de factura (obtener header, mutaciones de submit,
 * navegación, toasts) para que los formularios solo se preocupen por validación/estado.
 */
export function useFacturaActions({ mode, factura }: UseFacturaActionsOptions) {
  const router = useRouter();
  const { toast } = useToast();

  // Mutaciones
  const createMutation = useCreateFactura();
  const updateMutation = useUpdateFactura();
  const emitMutation = useEmitFactura();

  const handleSubmit = async (data: CreateFacturaData | UpdateFacturaData) => {
    if (!factura) {
      throw new Error("Invoice not found");
    }

    if (mode === "create" || mode === "edit") {
      await updateMutation.mutateAsync({
        sequence: factura.FGOrgSecuencia,
        data: data as UpdateFacturaData,
      });
      toast({
        title: "Invoice updated successfully",
        description: "The invoice has been updated successfully",
      });
      router.push(`/invoices/${factura.FGOrgSecuencia}`);
    }

    if (mode === "emit") {
      await emitMutation.mutateAsync({
        sequence: factura.FGOrgSecuencia,
        data: data as UpdateFacturaData,
      });
      toast({
        title: "Invoice emitted successfully",
        description: "The invoice has been emitted successfully",
      });
      router.push(`/invoices/${factura.FGOrgSecuencia}`);
      return;
    }
  };

  const isSubmitting =
    createMutation.isPending ||
    updateMutation.isPending ||
    emitMutation.isPending;

  return {
    mode,
    isSubmitting,
    handleSubmit,
  };
}



