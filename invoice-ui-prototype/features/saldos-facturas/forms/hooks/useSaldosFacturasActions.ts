import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import {
  useCreateSaldosFacturaHeader,
  useUpdateSaldosFactura,
} from "../../hooks/useSaldosFacturas";
import type {
  CreateSaldosFacturaHeaderData,
  UpdateSaldosFacturaData,
} from "../../schemas/saldos-factura-schema";
import type { Factura } from "../../types/server-types";

interface UseSaldosFacturaActionsOptions {
  mode: "create" | "edit";
  factura?: Factura;
}

/**
 * Encapsula todos los efectos secundarios de factura para el submit del formulario.
 *
 * Nota: Con la nueva arquitectura en tiempo real:
 * - CREATE mode: Crea header vía form submit, luego redirige a página de edición
 * - EDIT mode: Items guardados en tiempo real, header actualizado vía form submit
 */
export function useSaldosFacturaActions({
  mode,
  factura,
}: UseSaldosFacturaActionsOptions) {
  const router = useRouter();
  const { toast } = useToast();

  // Mutaciones para todos los modos
  const createHeaderMutation = useCreateSaldosFacturaHeader();
  const updateMutation = useUpdateSaldosFactura();

  /**
   * Manejar submit del formulario
   * - CREATE mode: Crea header, luego redirige a página de edición
   * - EDIT mode: Actualiza solo campos del header (items se guardan en tiempo real)
   * - EMIT mode: Emite la factura
   */
  const handleSubmit = async (
    data: CreateSaldosFacturaHeaderData | UpdateSaldosFacturaData
  ) => {
    if (mode === "create") {
      // Crear header (data ya está validado como CreateSaldosFacturaHeaderData)
      const createdFactura = await createHeaderMutation.mutateAsync(
        data as CreateSaldosFacturaHeaderData
      );
      const sequence = createdFactura.FGOrgSecuencia;

      toast({
        title: "Invoice created",
        description: "You can now add items to the invoice",
      });

      // Redirigir a página de edición para que el usuario pueda recargar sin perder datos
      router.push(`/balance-invoices/edit/${sequence}`);
      return;
    }

    // EDIT y EMIT modes requieren factura existente
    if (!factura) {
      throw new Error("Invoice not found");
    }

    if (mode === "edit") {
      // Actualizar solo campos del header (items se manejan por separado vía API en tiempo real)
      await updateMutation.mutateAsync({
        sequence: factura.FGOrgSecuencia,
        data: data as UpdateSaldosFacturaData,
      });

      toast({
        title: "Invoice updated successfully",
        description: "The invoice header has been updated successfully",
      });

      router.push(`/balance-invoices/${factura.FGOrgSecuencia}`);
      return;
    }
  };

  const isSubmitting =
    createHeaderMutation.isPending || updateMutation.isPending;

  return {
    mode,
    isSubmitting,
    handleSubmit,
  };
}
