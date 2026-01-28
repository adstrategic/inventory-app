"use client";

import { useState } from "react";
import { Form } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useFacturaFormLogic } from "./hooks/useSaldosFacturasFormLogic";
import { useFacturaRealTime } from "./hooks/useSaldosFacturasRealTime";
import { SaldosFacturasHeaderFields } from "./form-fields/SaldosFacturasHeaderFields";
import { SaldosFacturaTotals } from "./form-fields/SaldosFacturasTotals";
import { SaldosFacturasItemSection } from "./form-fields/SaldosFacturasItemSection";
import { FormHeader, FormErrorAlert, FormActions } from "@/components/forms";
import { ErrorBoundary } from "@/components/error-boundary";
import { facturaApi } from "../services/saldos-factura-api";
import { toast } from "sonner";
import { EstadoFactura } from "../types/server-types";

interface SaldosFacturasFormProps {
  mode: "create" | "edit";
  sequence?: number;
}

/**
 * FacturasForm - Componente de presentación puro
 * Responsabilidad única: Componer y renderizar UI del formulario
 * Toda la lógica de negocio se delega a hooks siguiendo principios SOLID
 */
export function SaldosFacturasForm({
  mode,
  sequence,
}: SaldosFacturasFormProps) {
  const router = useRouter();
  const [isDownloadingPDF, setIsDownloadingPDF] = useState(false);

  // Hook de operaciones en tiempo real (obtener datos, creación de header)
  // Este hook maneja la obtención de datos y creación de header
  const {
    factura: currentFactura,
    isLoading: isLoadingFactura,
    isError,
    error,
    isHeaderCreated,
    currentFacturaId,
  } = useFacturaRealTime({
    mode,
    sequence,
  });

  // Crear formulario con currentFactura como initialData
  // React Hook Form sincronizará automáticamente cuando currentFactura cambie vía prop 'values'
  // NOTA: Este formulario solo maneja el HEADER, items se manejan en un formulario separado
  const { form, handleSubmit, isDirty, rootError, isSubmitting } =
    useFacturaFormLogic({
      initialData: currentFactura, // El formulario se sincroniza automáticamente cuando esto cambia
      mode,
    });

  console.log(form.getValues(), "form");
  console.log(isDirty, "isDirty");

  const FGPago = form.watch("FGPago") || "CONTADO";
  // Watch FGValorTotal to pass to items form for validation
  const FGValorTotal = form.watch("FGValorTotal");

  // Manejar descarga de PDF
  const handleDownloadPDF = async () => {
    if (!sequence && !currentFacturaId) {
      toast.error("Balance Invoice sequence is required to download PDF");
      return;
    }

    const facturaSequence = sequence || currentFacturaId;
    if (!facturaSequence) {
      toast.error("Balance Invoice sequence is required to download PDF");
      return;
    }

    setIsDownloadingPDF(true);
    try {
      await facturaApi.downloadFacturaPDF(facturaSequence);
      toast.success("PDF downloaded successfully");
    } catch (error: any) {
      console.error("Error downloading PDF:", error);
      toast.error(error.message || "Error downloading PDF");
    } finally {
      setIsDownloadingPDF(false);
    }
  };

  // Verificar si la descarga de PDF debe estar disponible
  const canDownloadPDF = !!(
    currentFactura?.FGEstado === EstadoFactura.ACTIVE && sequence
  );

  // Configuración del header del formulario
  const formTitle =
    mode === "create" ? "Create Balance Invoice" : "Edit Balance Invoice";

  const formDescription =
    mode === "create"
      ? "Fill in the information below to create a new balance invoice for past transactions. After creating the header, you can add items."
      : "Update the balance invoice header information below. Items are saved automatically in real-time.";

  // Configuración de acciones del formulario
  // CREATE mode: Crea header vía form submit, luego redirige a página de edición
  // EDIT mode: Items guardados en tiempo real, header actualizado vía form submit
  const submitButtonText =
    mode === "create" ? "Create Invoice" : "Update Header";

  if (isLoadingFactura) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Manejar estado de error - solo mostrar error en modo edit/emit cuando se requieren datos
  if (error) {
    return (
      <ErrorBoundary
        error={error}
        entityName="Invoices"
        url={{
          path: "/balance-invoices",
          displayText: "Back to Balance Invoices",
        }}
      />
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="m-12 space-y-6">
        <FormHeader
          title={formTitle}
          description={formDescription}
          // canDownloadPDF={canDownloadPDF}
          // handleDownloadPDF={handleDownloadPDF}
          // isDownloadingPDF={isDownloadingPDF}
        />

        <Separator />

        <FormErrorAlert error={rootError} />

        {/* Header - Mostrar en todos los modos */}
        <Card>
          <CardHeader>
            <CardTitle>Balance Invoice Information</CardTitle>
          </CardHeader>
          <CardContent>
            <SaldosFacturasHeaderFields
              control={form.control}
              factura={currentFactura}
              FGPago={FGPago}
            />
          </CardContent>
        </Card>

        {/* Paso 2: Item - Mostrar en modo create después de crear header, o siempre en edit/emit */}
        {mode === "create" && !isHeaderCreated && (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              <p>Please create the invoice header first to add item</p>
            </CardContent>
          </Card>
        )}

        {/* Sección de Items - Formulario INDEPENDIENTE */}
        {(mode !== "create" || (isHeaderCreated && currentFacturaId)) && (
          <SaldosFacturasItemSection
            facturaId={currentFacturaId || sequence || null}
            dbItems={currentFactura?.facturau} // Items de React Query
            enabled={isHeaderCreated}
            FGValorTotal={FGValorTotal}
          />
        )}

        {/* Totales - Derivado de React Query (items guardados en DB) */}
        <Card>
          <CardHeader>
            <CardTitle>Totals</CardTitle>
          </CardHeader>
          <CardContent>
            <SaldosFacturaTotals factura={currentFactura} />
          </CardContent>
        </Card>

        {/* Form Actions - Unified submission for all modes */}
        {/* CREATE mode: Creates header via form submit, then redirects to edit page */}
        {/* EDIT mode: Items saved in real-time, header updated via form submit */}
        <FormActions
          isSubmitting={isSubmitting}
          submitLabel={submitButtonText}
          onCancel={() => router.back()}
          isDirty={isDirty}
          showDirtyIndicator={mode === "edit"}
        />
      </form>
    </Form>
  );
}
