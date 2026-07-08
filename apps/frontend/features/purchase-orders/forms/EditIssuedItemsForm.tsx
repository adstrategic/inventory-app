"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePurchaseOrder } from "../hooks/usePurchaseOrders";
import { PurchaseOrderItemsEditor } from "../components/PurchaseOrderItemsEditor";
import { purchaseOrderApi } from "../services/purchase-order-api";
import type { ServerPurchaseOrderItem } from "../types/server-types";

/**
 * Edits ONLY the items of an ISSUED purchase order (header locked) and then
 * RE-ISSUES it: the PDF is regenerated and re-sent to the supplier through the
 * same outbox path as the initial issue. Not available once a package list has
 * been registered (received goods reference the PO lines).
 */
export function EditIssuedItemsForm({ secuencia }: { secuencia: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: po, isLoading } = usePurchaseOrder(secuencia);

  const [items, setItems] = useState<ServerPurchaseOrderItem[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (po?.purchaseOrderU) setItems(po.purchaseOrderU);
  }, [po?.purchaseOrderU]);

  if (isLoading || !po) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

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

  const handleReissue = async () => {
    if (items.length === 0) {
      toast.error("The purchase order must keep at least one item");
      return;
    }
    setBusy(true);
    try {
      await purchaseOrderApi.reissue(secuencia);
      toast.success("Purchase order re-issued and re-sent to the supplier");
      queryClient.invalidateQueries({
        queryKey: ["purchaseOrders", "detail", secuencia],
      });
      router.push(`/purchase-orders/${secuencia}`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to re-issue purchase order");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl space-y-6">
      <Button
        variant="ghost"
        onClick={() => router.push(`/purchase-orders/${secuencia}`)}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to purchase order
      </Button>

      <div>
        <h1 className="text-2xl font-bold">Edit items — PO #{po.POGNro}</h1>
        <p className="text-sm text-muted-foreground">
          The header is locked after issue. Item changes are saved as you make
          them; press &quot;Re-issue &amp; send&quot; to regenerate the PDF and
          re-send the order to the supplier.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Items</CardTitle>
        </CardHeader>
        <CardContent>
          <PurchaseOrderItemsEditor
            secuencia={secuencia}
            tipo={po.POGTipo}
            items={items}
            onItemsChange={setItems}
            paisId={po.mproved?.ciudad?.estado?.pais?.id}
          />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button
          variant="outline"
          onClick={() => router.push(`/purchase-orders/${secuencia}`)}
        >
          Cancel
        </Button>
        <Button disabled={busy || items.length === 0} onClick={handleReissue}>
          <RefreshCw className="mr-2 h-4 w-4" />
          {busy ? "Re-issuing..." : "Re-issue & send"}
        </Button>
      </div>
    </div>
  );
}
