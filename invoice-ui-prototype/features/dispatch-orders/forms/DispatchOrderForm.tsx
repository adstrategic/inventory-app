"use client";

import { useMemo, useState } from "react";
import { Form } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, Download, Link, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useDispatchOrderFormLogic } from "./hooks/useDispatchOrderFormLogic";
import { useDispatchOrderRealTime } from "./hooks/useDispatchOrderRealTime";
import { useMultiStepForm, type FormStep } from "./hooks/useMultiStepForm";
import { DispatchOrderHeaderFields } from "./form-fields/DispatchOrderHeaderFields";
import { DispatchOrderTotals } from "./form-fields/DispatchOrderTotals";
import { DispatchOrderItemsSection } from "./form-fields/DispatchOrderItemsSection";
import { FormHeader, FormErrorAlert, FormActions } from "@/components/forms";
import { ErrorBoundary } from "@/components/error-boundary";
import { createDispatchOrderHeaderSchema } from "../schemas/dispatch-order-schema";
import type { CreateDispatchOrderHeaderData } from "../schemas/dispatch-order-schema";
import { dispatchOrderApi } from "../services/dispatch-order-api";
import { toast } from "sonner";

interface DispatchOrderFormProps {
  mode: "create" | "edit" | "emit";
  sequence?: number;
}

/**
 * DispatchOrderForm - Pure presentation component
 * Single Responsibility: Composing and rendering form UI
 * All business logic is delegated to hooks following SOLID principles
 */
export function DispatchOrderForm({ mode, sequence }: DispatchOrderFormProps) {
  const router = useRouter();
  const [isDownloadingPDF, setIsDownloadingPDF] = useState(false);

  // Real-time operations hook (fetching, header creation)
  // This hook handles data fetching and header creation
  const {
    dispatchOrder: currentDispatchOrder,
    isLoading: isLoadingDispatchOrder,
    isError,
    error,
    isHeaderCreated,
    currentOrderId,
    handleCreateHeader,
    isCreatingHeader,
  } = useDispatchOrderRealTime({
    mode,
    sequence,
  });

  // Create form with currentDispatchOrder as initialData
  // React Hook Form will automatically sync when currentDispatchOrder changes via 'values' prop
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
  } = useDispatchOrderFormLogic({
    initialData: currentDispatchOrder, // Form syncs automatically when this changes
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
        title: "Dispatch Order Information",
        validationSchema: createDispatchOrderHeaderSchema,
        position: 0,
        fields: [
          "DOGVendedorId",
          "DOGClienteId",
          "DOGPago",
          "DOGTipo",
          "DOGZona",
          "DOGTelefono1",
          "DOGTelefono2",
          "DOGCorreo1",
          "DOGCorreo2",
          "DOGDireccionEntrega",
          "DOGCiudadId",
          "DOGFechaCreado",
          "DOGCondicion1",
          "DOGCondicion2",
          "DOGCondicion3",
        ],
      },
      {
        id: "items",
        title: "Dispatch Order Items",
        validationSchema: null, // Items validated in real-time
        position: 1,
        fields: ["dispatchOrderU"],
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

      // Extract header data (already validated by schema)
      const headerData: CreateDispatchOrderHeaderData = {
        DOGClienteId: formValues.DOGClienteId,
        DOGVendedorId: formValues.DOGVendedorId,
        DOGPurchaseOrder: formValues.DOGPurchaseOrder,
        DOGPago: formValues.DOGPago,
        DOGTipo: formValues.DOGTipo,
        DOGZona: formValues.DOGZona,
        DOGTelefono1: formValues.DOGTelefono1,
        DOGTelefono2: formValues.DOGTelefono2,
        DOGCorreo1: formValues.DOGCorreo1,
        DOGCorreo2: formValues.DOGCorreo2,
        DOGDireccionEntrega: formValues.DOGDireccionEntrega,
        DOGCiudadId: formValues.DOGCiudadId,
        DOGFechaCreado: formValues.DOGFechaCreado,
        DOGCondicion1: formValues.DOGCondicion1,
        DOGCondicion2: formValues.DOGCondicion2,
        DOGCondicion3: formValues.DOGCondicion3,
      };

      try {
        // Create header (this will update isHeaderCreated and currentOrderId)
        const sequence = await handleCreateHeader(headerData);
        // Redirect to edit page so the user can reload without losing data
        router.push(`/dispatch-orders/edit/${sequence}`);
      } catch (error) {
        // Use the same error handler as form submission
        // This will set form errors (field-specific or root) and show toast notification
        handleErrorWithToast(error);
        // Don't re-throw - let the error display in the form (same pattern as useDispatchOrderFormLogic)
        // This prevents advancing to next step if creation failed
      }
    });
  };

  const DOGPago = form.watch("DOGPago") || "CONTADO";

  // Handle PDF download
  const handleDownloadPDF = async () => {
    if (!sequence && !currentOrderId) {
      toast.error("Dispatch order sequence is required to download PDF");
      return;
    }

    const orderSequence = sequence || currentOrderId;
    if (!orderSequence) {
      toast.error("Dispatch order sequence is required to download PDF");
      return;
    }

    setIsDownloadingPDF(true);
    try {
      await dispatchOrderApi.downloadDispatchOrderPDF(orderSequence);
      toast.success("PDF downloaded successfully");
    } catch (error: any) {
      console.error("Error downloading PDF:", error);
      toast.error(error.message || "Error downloading PDF");
    } finally {
      setIsDownloadingPDF(false);
    }
  };

  // Check if PDF download should be available
  const canDownloadPDF = !!(
    currentDispatchOrder?.DOGEstado === "DRAFT" && sequence
  );

  // Form header configuration
  const formTitle =
    mode === "create"
      ? "Create Dispatch Order"
      : mode === "emit"
      ? "Emit Dispatch Order"
      : "Edit Dispatch Order";

  const formDescription =
    mode === "create"
      ? "Fill in the information below to create a new dispatch order."
      : mode === "emit"
      ? "Review and update the dispatch order. All products must have a cost greater than 0 to emit."
      : "Update the dispatch order information below.";

  // Form actions configuration
  const submitButtonText =
    mode === "create"
      ? "Save as Draft"
      : mode === "emit"
      ? "Emit Dispatch Order"
      : "Update Dispatch Order";

  if (isLoadingDispatchOrder) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Handle error state - only show error in edit/emit mode when data is required
  if (error) {
    return (
      <ErrorBoundary
        error={error}
        entityName="Dispatch Orders"
        url={{
          path: "/dispatch-orders",
          displayText: "Back to Dispatch Orders",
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

        {/* Step 1: Header - Show in edit/emit mode always, or in create mode if header not created */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Dispatch Order Information</CardTitle>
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
                    "Create Order"
                  )}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <DispatchOrderHeaderFields
              control={form.control}
              dispatchOrder={currentDispatchOrder}
              DOGPago={DOGPago}
            />
          </CardContent>
        </Card>

        {/* Step 2: Items - Show in create mode after header is created, or always in edit/emit */}
        {mode === "create" && !isHeaderCreated && (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              <p>Please create the order header first to add items</p>
            </CardContent>
          </Card>
        )}

        {(mode !== "create" || (isHeaderCreated && currentOrderId)) && (
          <DispatchOrderItemsSection
            orderId={currentOrderId || sequence || 0}
            fields={fields}
            control={form.control}
            setValue={form.setValue}
            DOGPago={DOGPago}
            details={currentDispatchOrder?.dispatchOrderU}
            onAppend={() =>
              append({
                DOUInvcaruniId: 0,
                DOUCantidad: 1,
                DOUVrUnitario: 0,
                DOUDescuento: 0,
                DOUTieneImpuesto: true,
                DOULote: null,
                DOUReservar: false,
              })
            }
            onRemove={remove}
            itemsError={form.formState.errors.dispatchOrderU}
          />
        )}

        {/* Totals */}
        <Card>
          <CardHeader>
            <CardTitle>Totals</CardTitle>
          </CardHeader>
          <CardContent>
            <DispatchOrderTotals
              items={watchedItems || currentDispatchOrder?.dispatchOrderU || []}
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
