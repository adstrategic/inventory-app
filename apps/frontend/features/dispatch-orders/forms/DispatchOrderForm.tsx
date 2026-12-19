"use client";

import { useEffect, useRef, useState } from "react";
import { Form } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, RefreshCw, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import {
  EmailRecipientsDialog,
  type EmailDialogOptions,
} from "@/components/shared/email-recipients-dialog";
import {
  REEMIT_SKIP_EMAIL_HINT,
  REEMIT_SKIP_EMAIL_LABEL,
  reemitToastDescription,
} from "../utils/reemit-email";
import { useRegenerateEmittedDispatchPdf } from "../hooks/useDispatchOrders";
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

  // Emit is only for DRAFT orders. Edit is for DRAFT (header + items) and EMITTED
  // (items only; the header is locked and the order must be re-emitted).
  const allowedStates: Array<string> =
    mode === "edit" ? ["DRAFT", "EMITTED"] : ["DRAFT"];
  const shouldRedirect =
    (mode === "edit" || mode === "emit") &&
    currentDispatchOrder &&
    initialEstadoRef.current !== null &&
    !allowedStates.includes(initialEstadoRef.current);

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
  const { toast } = useToast();
  const { flushAllPendingItemUpdates, isFlushingItems } =
    useDispatchOrderItemsFlush();
  const regenerateEmittedPdf = useRegenerateEmittedDispatchPdf();
  const [reemitDialogOpen, setReemitDialogOpen] = useState(false);

  // EMITTED order opened in edit mode: header locked, only items can change.
  const isEmittedEdit =
    mode === "edit" && currentDispatchOrder?.DOGEstado === "EMITTED";
  // Server-computed: true only when the items really differ from the last emission.
  const needsReemit =
    isEmittedEdit &&
    Boolean(currentDispatchOrder?.DOGEmittedPdfNeedsWarehouseRefresh);

  const handleReemitConfirm = async (
    emails: string[],
    { sendEmail }: EmailDialogOptions,
  ) => {
    if (!currentDispatchOrder || !needsReemit) return;
    // Make sure every pending item edit reached the server before re-emitting.
    await flushAllPendingItemUpdates();
    await regenerateEmittedPdf.mutateAsync({
      secuencia: currentDispatchOrder.DOGOrgSecuencia,
      emails,
      sendEmail,
    });
    toast({
      title: "Dispatch order re-emitted",
      description: reemitToastDescription(sendEmail),
    });
    router.push(`/dispatch-orders/${currentDispatchOrder.DOGOrgSecuencia}`);
  };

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
        : isEmittedEdit
          ? "Edit Items of Emitted Dispatch Order"
          : "Edit Dispatch Order";

  const formDescription =
    mode === "create"
      ? "Fill in the information below to create a new dispatch order. After creating the header, you can add items."
      : mode === "emit"
        ? "Review and update the dispatch order. All products must have a cost greater than 0 to emit."
        : isEmittedEdit
          ? "Only the items can be edited. Changes are saved automatically; re-emit the order to send the updated document before dispatching."
          : "Update the dispatch order header information below. Items are saved automatically in real-time.";

  const submitButtonText =
    mode === "create"
      ? "Create Order"
      : mode === "edit"
        ? "Update Header"
        : "Emit Dispatch Order";

  return (
    <Form {...form}>
      <form
        onSubmit={isEmittedEdit ? (e) => e.preventDefault() : handleSubmit}
        className="m-12 space-y-6"
      >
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
            {/* Header is read-only once emitted */}
            <fieldset
              disabled={isEmittedEdit}
              className={
                isEmittedEdit
                  ? "min-w-0 border-0 p-0 opacity-70 pointer-events-none"
                  : "min-w-0 border-0 p-0"
              }
            >
              <DispatchOrderHeaderFields
                control={form.control}
                dispatchOrder={currentDispatchOrder}
              />
            </fieldset>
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
                DOUPallets: null,
                DOUDispatchAsInvcaruniId: null,
                DOULote: null,
                DOUNroDocumento: null,
                DOUReservar: false,
              })
            }
            onRemove={remove}
            itemsError={form.formState.errors.dispatchOrderU}
            isEmitted={isEmittedEdit}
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

        {isEmittedEdit ? (
          <div className="space-y-3 pt-4">
            {needsReemit && (
              <div className="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  The items changed since the last emission. Re-emit the order to
                  send the updated document before it can be dispatched.
                </span>
              </div>
            )}
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  router.push(
                    `/dispatch-orders/${currentDispatchOrder?.DOGOrgSecuencia}`,
                  )
                }
              >
                Back to order
              </Button>
              <Button
                type="button"
                disabled={
                  !needsReemit ||
                  isFlushingItems ||
                  regenerateEmittedPdf.isPending
                }
                onClick={() => setReemitDialogOpen(true)}
              >
                {regenerateEmittedPdf.isPending || isFlushingItems ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="mr-2 h-4 w-4" />
                )}
                Re-emit & notify
              </Button>
            </div>
          </div>
        ) : (
          <FormActions
            isSubmitting={isSubmitting}
            submitDisabled={isFlushingItems}
            submitLabel={submitButtonText}
            submittingLabel={isFlushingItems ? "Saving items..." : undefined}
            onCancel={() => router.back()}
            isDirty={isDirty}
            showDirtyIndicator={mode === "edit"}
          />
        )}
      </form>
      <EmailRecipientsDialog
        {...emailDialog}
        title="Emit dispatch order"
        description="The dispatch order will be emitted and the client copy sent to the recipients below."
        documentLabel="dispatch order"
        confirmLabel="Emit & send"
        allowSkipEmail
        skipEmailConfirmLabel="Emit without email"
        skipEmailHint="The client won't get an email. The warehouse still gets the pick list, without the sales/admin copies. You can send it later with “Resend by email”."
      />
      <EmailRecipientsDialog
        open={reemitDialogOpen}
        onOpenChange={setReemitDialogOpen}
        title="Re-emit dispatch order"
        description="The updated document will be sent to the warehouse and to the client recipients below."
        defaultEmails={[
          currentDispatchOrder?.DOGCorreo1,
          currentDispatchOrder?.DOGCorreo2,
        ]}
        documentLabel="dispatch order"
        confirmLabel="Re-emit & send"
        allowSkipEmail
        skipEmailConfirmLabel={REEMIT_SKIP_EMAIL_LABEL}
        skipEmailHint={REEMIT_SKIP_EMAIL_HINT}
        onConfirm={handleReemitConfirm}
      />
    </Form>
  );
}
