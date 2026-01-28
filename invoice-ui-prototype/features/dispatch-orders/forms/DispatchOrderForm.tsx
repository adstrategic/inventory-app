"use client";

import { Form } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDispatchOrderFormLogic } from "./hooks/useDispatchOrderFormLogic";
import { useDispatchOrderRealTime } from "./hooks/useDispatchOrderRealTime";
import { DispatchOrderHeaderFields } from "./form-fields/DispatchOrderHeaderFields";
import { DispatchOrderTotals } from "./form-fields/DispatchOrderTotals";
import { DispatchOrderItemsSection } from "./form-fields/DispatchOrderItemsSection";
import { FormHeader, FormErrorAlert, FormActions } from "@/components/forms";
import { ErrorBoundary } from "@/components/error-boundary";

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

  // Real-time operations hook (fetching, header creation)
  // This hook handles data fetching and header creation
  const {
    dispatchOrder: currentDispatchOrder,
    isLoading: isLoadingDispatchOrder,
    isError,
    error,
    isHeaderCreated,
    currentOrderId,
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
    handleSubmit,
    isDirty,
    rootError,
    isSubmitting,
  } = useDispatchOrderFormLogic({
    initialData: currentDispatchOrder, // Form syncs automatically when this changes
    mode,
  });

  const DOGPago = form.watch("DOGPago") || "CONTADO";

  // Form header configuration
  const formTitle =
    mode === "create"
      ? "Create Dispatch Order"
      : mode === "emit"
      ? "Emit Dispatch Order"
      : "Edit Dispatch Order";

  const formDescription =
    mode === "create"
      ? "Fill in the information below to create a new dispatch order. After creating the header, you can add items."
      : mode === "emit"
      ? "Review and update the dispatch order. All products must have a cost greater than 0 to emit."
      : "Update the dispatch order header information below. Items are saved automatically in real-time.";

  // Form actions configuration
  // CREATE mode: Creates header via form submit, then redirects to edit page
  // EDIT mode: Items saved in real-time, header updated via form submit
  // EMIT mode: Form submit is used to emit the dispatch order
  const submitButtonText =
    mode === "create"
      ? "Create Order"
      : mode === "edit"
      ? "Update Header"
      : "Emit Dispatch Order";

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
        <FormHeader title={formTitle} description={formDescription} />

        <Separator />

        <FormErrorAlert error={rootError} />

        {/* Header - Show in all modes */}
        <Card>
          <CardHeader>
            <CardTitle>Dispatch Order Information</CardTitle>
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
                DOUTieneImpuesto: false,
                DOULote: null,
                DOUNroDocumento: null,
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
            <DispatchOrderTotals dispatchOrder={currentDispatchOrder} />
          </CardContent>
        </Card>

        {/* Form Actions - Unified submission for all modes */}
        {/* CREATE mode: Creates header via form submit, then redirects to edit page */}
        {/* EDIT mode: Items saved in real-time, header updated via form submit */}
        {/* EMIT mode: Form submit is used to emit the dispatch order */}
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
