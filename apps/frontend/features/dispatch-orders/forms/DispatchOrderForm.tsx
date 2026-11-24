"use client";

import { useEffect, useRef } from "react";
import { Form } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useDispatchOrderFormLogic } from "./hooks/useDispatchOrderFormLogic";
import { useDispatchOrderRealTime } from "./hooks/useDispatchOrderRealTime";
import { DispatchOrderHeaderFields } from "./form-fields/DispatchOrderHeaderFields";
import { DispatchOrderTotals } from "./form-fields/DispatchOrderTotals";
import { DispatchOrderItemsSection } from "./form-fields/DispatchOrderItemsSection";
import { FormHeader, FormErrorAlert, FormActions } from "@/components/forms";
import { ErrorBoundary } from "@/components/error-boundary";
import {
  DispatchOrderItemsFlushProvider,
  useDispatchOrderItemsFlush,
} from "./context/DispatchOrderItemsFlushContext";
import { EmailRecipientsDialog } from "@/components/shared/email-recipients-dialog";
import type { DispatchOrder } from "../types/server-types";

interface DispatchOrderFormProps {
  mode: "create" | "edit" | "emit";
  sequence?: number;
}

export function DispatchOrderForm({ mode, sequence }: DispatchOrderFormProps) {
  const router = useRouter();
  const { toast } = useToast();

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

  const initialEstadoRef = useRef<
    "DRAFT" | "EMITTED" | "DISPATCHED" | "INVOICED" | "VOIDED" | null
  >(null);
  if (
    (mode === "edit" || mode === "emit") &&
    currentDispatchOrder &&
    initialEstadoRef.current === null
  ) {
    initialEstadoRef.current = currentDispatchOrder.DOGEstado;
  }

  const shouldRedirect =
    (mode === "edit" || mode === "emit") &&
    currentDispatchOrder &&
    initialEstadoRef.current !== null &&
    initialEstadoRef.current !== "DRAFT";

  useEffect(() => {
    if (!shouldRedirect) return;
    toast({
      title:
        mode === "edit"
          ? "This order can no longer be edited"
          : "This order has already been emitted or dispatched",
      variant: "default",
    });
    router.replace("/dispatch-orders");
  }, [shouldRedirect, mode, router, toast]);

  if (shouldRedirect) {
    return null;
  }

  if (isLoadingDispatchOrder) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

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
    <DispatchOrderItemsFlushProvider>
      <DispatchOrderFormContent
        mode={mode}
        sequence={sequence}
        currentDispatchOrder={currentDispatchOrder}
        isHeaderCreated={isHeaderCreated}
        currentOrderId={currentOrderId}
      />
    </DispatchOrderItemsFlushProvider>
  );
}

interface DispatchOrderFormContentProps {
  mode: "create" | "edit" | "emit";
  sequence?: number;
  currentDispatchOrder?: DispatchOrder;
  isHeaderCreated: boolean;
  currentOrderId: number | null;
}

function DispatchOrderFormContent({
  mode,
  sequence,
  currentDispatchOrder,
  isHeaderCreated,
  currentOrderId,
}: DispatchOrderFormContentProps) {
  const router = useRouter();
  const { flushAllPendingItemUpdates, isFlushingItems } =
    useDispatchOrderItemsFlush();

  const {
    form,
    fields,
    append,
    remove,
    handleSubmit,
    emailDialog,
    isDirty,
    rootError,
    isSubmitting,
  } = useDispatchOrderFormLogic({
    initialData: currentDispatchOrder,
    mode,
    flushPendingItemUpdates: flushAllPendingItemUpdates,
  });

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

  const submitButtonText =
    mode === "create"
      ? "Create Order"
      : mode === "edit"
        ? "Update Header"
        : "Emit Dispatch Order";

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="m-12 space-y-6">
        <FormHeader
          title={formTitle}
          description={formDescription}
          backHref="/dispatch-orders"
          backLabel="Go Back to Dispatch Orders"
        />

        <Separator />

        <FormErrorAlert error={rootError} />

        <Card>
          <CardHeader>
            <CardTitle>Dispatch Order Information</CardTitle>
          </CardHeader>
          <CardContent>
            <DispatchOrderHeaderFields
              control={form.control}
              dispatchOrder={currentDispatchOrder}
            />
          </CardContent>
        </Card>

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
            DOGPago="CONTADO"
            details={currentDispatchOrder?.dispatchOrderU}
            onAppend={() =>
              append({
                DOUInvcaruniId: 0,
                DOUCantidad: 1,
                DOUVrUnitario: 0,
                DOUDescuento: 0,
                DOUTieneImpuesto: false,
                DOUDispatchAsInvcaruniId: null,
                DOULote: null,
                DOUNroDocumento: null,
                DOUReservar: false,
              })
            }
            onRemove={remove}
            itemsError={form.formState.errors.dispatchOrderU}
          />
        )}

        <Card>
          <CardHeader>
            <CardTitle>Totals</CardTitle>
          </CardHeader>
          <CardContent>
            <DispatchOrderTotals dispatchOrder={currentDispatchOrder} />
          </CardContent>
        </Card>

        <FormActions
          isSubmitting={isSubmitting}
          submitDisabled={isFlushingItems}
          submitLabel={submitButtonText}
          submittingLabel={isFlushingItems ? "Saving items..." : undefined}
          onCancel={() => router.back()}
          isDirty={isDirty}
          showDirtyIndicator={mode === "edit"}
        />
      </form>
      <EmailRecipientsDialog
        {...emailDialog}
        title="Emit dispatch order"
        description="The dispatch order will be emitted and the client copy sent to the recipients below."
        documentLabel="dispatch order"
        confirmLabel="Emit & send"
      />
    </Form>
  );
}
