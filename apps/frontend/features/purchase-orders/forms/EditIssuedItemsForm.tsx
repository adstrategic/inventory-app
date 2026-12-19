"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import {
  EmailRecipientsDialog,
  type EmailDialogOptions,
} from "@/components/shared/email-recipients-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatearFecha } from "@/lib/utils";
import {
  usePurchaseOrder,
  useReissuePurchaseOrder,
} from "../hooks/usePurchaseOrders";
import { purchaseOrderUtils } from "../services/purchase-order-api";
import { PurchaseOrderItemsEditor } from "../components/PurchaseOrderItemsEditor";

function formatDate(value?: string | null): string {
  if (!value) return "N/A";
  return formatearFecha(value);
}

/**
 * Edits ONLY the items of an ISSUED purchase order (header locked) and then
 * RE-ISSUES it: the PDF is regenerated through the same outbox path as the
 * initial issue and, if the user chooses so in the recipients dialog, sent to
 * the recipients picked there. Not available once a package list has
 * been registered (received goods reference the PO lines).
 */
export function EditIssuedItemsForm({ secuencia }: { secuencia: number }) {
  const router = useRouter();
  const { data: po, isLoading } = usePurchaseOrder(secuencia);
  const reissue = useReissuePurchaseOrder();
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);

  if (isLoading || !po) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const items = po.purchaseOrderU ?? [];
  const hasPackageLists = (po.packageLists?.length ?? 0) > 0;

  if (po.POGEstado !== "ISSUED" || hasPackageLists) {
    return (
      <div className="p-8 space-y-4">
        <p className="text-sm text-muted-foreground">
          {hasPackageLists
            ? "Items cannot be modified after a package list has been registered."
            : "Only issued purchase orders can have their items edited here. Draft orders are edited from the regular edit page."}
        </p>
        <Button onClick={() => router.push(`/purchase-orders/${secuencia}`)}>
          Back to purchase order
        </Button>
      </div>
    );
  }

  const handleReissue = () => {
    if (items.length === 0) {
      toast.error("The purchase order must keep at least one item");
      return;
    }
    // Who receives it (or whether anyone does) is chosen in the dialog.
    setEmailDialogOpen(true);
  };

  // Errors are shown by the dialog, which stays open so the user can retry.
  const confirmReissue = async (
    emails: string[],
    { sendEmail }: EmailDialogOptions,
  ) => {
    await reissue.mutateAsync({ secuencia, emails, sendEmail });
    toast.success(
      sendEmail
        ? `Purchase order re-issued and re-sent to ${emails.join(", ")}`
        : "Purchase order re-issued without sending an email",
    );
    router.push(`/purchase-orders/${secuencia}`);
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8">
      <Button
        variant="ghost"
        className="self-start"
        onClick={() => router.push(`/purchase-orders/${secuencia}`)}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to purchase order
      </Button>

      <div>
        <h1 className="text-2xl font-bold">Edit items — PO #{po.POGNro}</h1>
        <p className="text-sm text-muted-foreground">
          The header is locked after issue. Item changes are saved as you make
          them; press &quot;Re-issue&quot; to regenerate the PDF and choose
          whether to send it, and to whom.
        </p>
      </div>

      {/* Read-only header summary — the header is locked after issue, shown
          here only so you know which order's items you are editing. */}
      <Card>
        <CardHeader>
          <CardTitle>Header (read-only)</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: "Number", value: `#${po.POGNro}` },
              { label: "Type", value: purchaseOrderUtils.tipoLabel(po.POGTipo) },
              {
                label: "Status",
                value: purchaseOrderUtils.estadoLabel(po.POGEstado),
              },
              { label: "Supplier", value: po.mproved?.MPDescripcion || "N/A" },
              { label: "Supplier email", value: po.POGCorreo1 || "N/A" },
              ...(po.POGCorreo2
                ? [{ label: "Secondary email", value: po.POGCorreo2 }]
                : []),
              { label: "Created date", value: formatDate(po.POGFechaCreado) },
              { label: "Issue date", value: formatDate(po.POGFechaEmision) },
              ...(po.POGTipo === "SECONDARY" && po.parent
                ? [{ label: "Main purchase order", value: `#${po.parent.POGNro}` }]
                : []),
              ...(po.POGContacto
                ? [{ label: "Contact person", value: po.POGContacto }]
                : []),
              ...(po.POGFechaEnvio
                ? [{ label: "Ship date", value: po.POGFechaEnvio }]
                : []),
              ...(po.POGTerminosPago
                ? [{ label: "Pay terms", value: po.POGTerminosPago }]
                : []),
              ...(po.POGTerminoVenta
                ? [{ label: "Sale term", value: po.POGTerminoVenta }]
                : []),
              ...(po.POGTerminosNegociacion
                ? [
                    {
                      label: "Negotiation terms",
                      value: po.POGTerminosNegociacion,
                    },
                  ]
                : []),
              ...(po.POGObservaciones
                ? [{ label: "Notes", value: po.POGObservaciones }]
                : []),
            ].map((field) => (
              <div key={field.label} className="flex flex-col gap-1">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {field.label}
                </dt>
                <dd className="text-sm text-foreground">{field.value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Items</CardTitle>
        </CardHeader>
        <CardContent>
          <PurchaseOrderItemsEditor
            secuencia={secuencia}
            tipo={po.POGTipo}
            items={items}
            paisId={po.mproved?.ciudad?.estado?.pais?.id}
          />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          onClick={() => router.push(`/purchase-orders/${secuencia}`)}
          disabled={reissue.isPending}
        >
          Cancel
        </Button>
        <Button
          disabled={reissue.isPending || items.length === 0}
          onClick={handleReissue}
          className="min-w-[140px]"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          {reissue.isPending ? "Re-issuing..." : "Re-issue"}
        </Button>
      </div>

      <EmailRecipientsDialog
        open={emailDialogOpen}
        onOpenChange={setEmailDialogOpen}
        title="Re-issue purchase order"
        description="The PDF will be regenerated with the current items and sent to the recipients below."
        defaultEmails={[po.POGCorreo1, po.POGCorreo2]}
        documentLabel="purchase order"
        confirmLabel="Re-issue & send"
        allowSkipEmail
        skipEmailConfirmLabel="Re-issue without email"
        onConfirm={confirmReissue}
      />
    </div>
  );
}
