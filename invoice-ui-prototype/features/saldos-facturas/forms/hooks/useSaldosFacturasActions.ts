import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import {
  useSaldosFactura,
  useCreateSaldosFacturaHeader,
  useUpdateSaldosFactura,
} from "../../hooks/useSaldosFacturas";
import type {
  CreateSaldosFacturaHeaderData,
  UpdateSaldosFacturaData,
} from "../../schemas/saldos-factura-schema";
import type { Factura } from "../../types/server-types";

interface UseSaldosFacturaActionsOptions {
  mode: "create" | "edit" | "emit";
  factura?: Factura;
}

/**
 * Encapsula todos los efectos secundarios de factura (obtener header, mutaciones de submit,
 * navegación, toasts) para que los formularios solo se preocupen por validación/estado.
 */
export function useSaldosFacturaActions({
  mode,
  factura,
}: UseSaldosFacturaActionsOptions) {
  const router = useRouter();
  const { toast } = useToast();

  // Mutaciones
  const createMutation = useCreateSaldosFacturaHeader();
  const updateMutation = useUpdateSaldosFactura();

  const handleSubmit = async (
    data: CreateSaldosFacturaHeaderData | UpdateSaldosFacturaData
  ) => {
    if (!factura) {
      throw new Error("Invoice not found");
    }

    if (mode === "create" || mode === "edit") {
      await updateMutation.mutateAsync({
        sequence: factura.FGOrgSecuencia,
        data: data as UpdateSaldosFacturaData,
      });
      toast({
        title: "Invoice updated successfully",
        description: "The invoice has been updated successfully",
      });
      router.push(`/balance-invoices/${factura.FGOrgSecuencia}`);
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return {
    mode,
    isSubmitting,
    handleSubmit,
  };
}
