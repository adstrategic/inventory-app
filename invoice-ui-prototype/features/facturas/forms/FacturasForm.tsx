"use client";

import { useMemo, useState } from "react";
import { Form } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useFacturaFormLogic } from "./hooks/useFacturaFormLogic";
import { useFacturaRealTime } from "./hooks/useFacturaRealTime";
import { useMultiStepForm, type FormStep } from "./hooks/useMultiStepForm";
import { FacturaHeaderFields } from "./form-fields/FacturaHeaderFields";
import { FacturaTotals } from "./form-fields/FacturaTotals";
import { FacturaItemSection } from "./form-fields/FacturaItemSection";
import { FormHeader, FormErrorAlert, FormActions } from "@/components/forms";
import { ErrorBoundary } from "@/components/error-boundary";
import { createFacturaHeaderSchema } from "../schemas/factura-schema";
import type { CreateFacturaHeaderData } from "../schemas/factura-schema";
import { facturaApi } from "../services/factura-api";
import { toast } from "sonner";
import { EstadoFactura } from "../types/server-types";

interface FacturasFormProps {
  mode: "create" | "edit" | "emit";
  sequence?: number;
}

/**
 * FacturasForm - Componente de presentación puro
 * Responsabilidad única: Componer y renderizar UI del formulario
 * Toda la lógica de negocio se delega a hooks siguiendo principios SOLID
 */
export function FacturasForm({ mode, sequence }: FacturasFormProps) {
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
    handleCreateHeader,
    isCreatingHeader,
  } = useFacturaRealTime({
    mode,
    sequence,
  });

  // Crear formulario con currentFactura como initialData
  // React Hook Form sincronizará automáticamente cuando currentFactura cambie vía prop 'values'
  const {
    form,
    fields,
    append,
    remove,
    watchedItems,
    handleSubmit,
    isDirty,
    rootError,
    handleErrorWithToast,
    isSubmitting,
  } = useFacturaFormLogic({
    initialData: currentFactura, // El formulario se sincroniza automáticamente cuando esto cambia
    mode,
  });

  // Define steps for multi-step form (only in create mode)
  const steps: FormStep[] = useMemo(() => {
    if (mode !== "create") {
      // In edit/emit mode, no multi-step needed
      return [];
    }

    return [
      {
        id: "header",
        title: "Invoice Information",
        validationSchema: createFacturaHeaderSchema,
        position: 0,
        fields: [
          "FGVendedorId",
          "FGClienteId",
          "FGPago",
          "FGTelefono1",
          "FGTelefono2",
          "FGCorreo1",
          "FGCorreo2",
          "FGDireccionEntrega",
          "FGCiudadId",
          "FGFechaCreado",
          "FGFechaVencimiento",
          "FGCondicion1",
          "FGCondicion2",
          "FGCondicion3",
        ],
      },
      {
        id: "items",
        title: "Invoice Item",
        validationSchema: null, // Items validated in real-time
        position: 1,
        fields: ["facturau"],
      },
    ];
  }, [mode]);

  // Multi-step form hook (only used in create mode)
  const multiStepForm = useMultiStepForm({
    form,
    steps,
    initialStep: isHeaderCreated ? 1 : 0, // Start at step 1 if header already created
  });

  // Handle step 1 submit (header creation)
  const handleStep1Submit = async () => {
    // Use nextStep with callback to create header after validation
    await multiStepForm.nextStep(async () => {
      // Get validated form values
      const formValues = form.getValues();

      // Extraer datos del header (ya validados por schema)
      const headerData: CreateFacturaHeaderData = {
        FGClienteId: formValues.FGClienteId,
        FGVendedorId: formValues.FGVendedorId,
        FGPurchaseOrder: formValues.FGPurchaseOrder,
        FGPago: formValues.FGPago,
        FGTelefono1: formValues.FGTelefono1,
        FGTelefono2: formValues.FGTelefono2,
        FGCorreo1: formValues.FGCorreo1,
        FGCorreo2: formValues.FGCorreo2,
        FGDireccionEntrega: formValues.FGDireccionEntrega,
        FGCiudadId: formValues.FGCiudadId,
        FGFechaCreado: formValues.FGFechaCreado,
        FGFechaVencimiento: formValues.FGFechaVencimiento,
        FGCondicion1: formValues.FGCondicion1,
        FGCondicion2: formValues.FGCondicion2,
        FGCondicion3: formValues.FGCondicion3,
      };

      try {
        // Crear header (esto actualizará isHeaderCreated y currentFacturaId)
        const sequence = await handleCreateHeader(headerData);
        // Redirigir a página de edición para que el usuario pueda recargar sin perder datos
        router.push(`/invoices/edit/${sequence}`);
      } catch (error) {
        // Use the same error handler as form submission
        // This will set form errors (field-specific or root) and show toast notification
        handleErrorWithToast(error);
        // Don't re-throw - let the error display in the form (same pattern as useDispatchOrderFormLogic)
        // This prevents advancing to next step if creation failed
      }
    });
  };

  const FGPago = form.watch("FGPago") || "CONTADO";

  // Manejar descarga de PDF
  const handleDownloadPDF = async () => {
    if (!sequence && !currentFacturaId) {
      toast.error("Invoice sequence is required to download PDF");
      return;
    }

    const facturaSequence = sequence || currentFacturaId;
    if (!facturaSequence) {
      toast.error("Invoice sequence is required to download PDF");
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
    mode === "create"
      ? "Create Invoice"
      : mode === "emit"
      ? "Emit Invoice"
      : "Edit Invoice";

  const formDescription =
    mode === "create"
      ? "Fill in the information below to create a new invoice for past transactions."
      : mode === "emit"
      ? "Review and update the invoice before emitting."
      : "Update the invoice information below.";

  // Configuración de acciones del formulario
  const submitButtonText =
    mode === "create"
      ? "Save as Draft"
      : mode === "emit"
      ? "Emit Invoice"
      : "Update Invoice";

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
          path: "/invoices",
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
          canDownloadPDF={canDownloadPDF}
          handleDownloadPDF={handleDownloadPDF}
          isDownloadingPDF={isDownloadingPDF}
        />

        <Separator />

        <FormErrorAlert error={rootError} />

        {/* Paso 1: Header - Mostrar en modo edit/emit siempre, o en modo create si header no creado */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Invoice Information</CardTitle>
              {mode === "create" && !isHeaderCreated && (
                <Button
                  type="button"
                  onClick={handleStep1Submit}
                  disabled={isCreatingHeader}
                >
                  {isCreatingHeader ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Invoice"
                  )}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <FacturaHeaderFields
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

        {(mode !== "create" || (isHeaderCreated && currentFacturaId)) && (
          <FacturaItemSection
            facturaId={currentFacturaId || sequence || 0}
            fields={fields}
            control={form.control}
            setValue={form.setValue}
            details={currentFactura?.facturau}
            onAppend={() =>
              append({
                FUInvcaruniId: 0,
                FUVrUnitario: 0,
              })
            }
            onRemove={remove}
            itemsError={form.formState.errors.facturau}
          />
        )}

        {/* Totales */}
        <Card>
          <CardHeader>
            <CardTitle>Totals</CardTitle>
          </CardHeader>
          <CardContent>
            <FacturaTotals
              items={watchedItems || currentFactura?.facturau || []}
            />
          </CardContent>
        </Card>

        {/* Form Actions */}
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
