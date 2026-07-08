"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePurchaseOrder } from "../hooks/usePurchaseOrders";
import { PurchaseOrderCreateForm } from "./PurchaseOrderCreateForm";
import { PurchaseOrderItemsEditor } from "../components/PurchaseOrderItemsEditor";
import type { ServerPurchaseOrderItem } from "../types/server-types";

export function PurchaseOrderEditForm({ secuencia }: { secuencia: number }) {
  const router = useRouter();
  const { data: po, isLoading } = usePurchaseOrder(secuencia);

  const [items, setItems] = useState<ServerPurchaseOrderItem[]>([]);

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

  if (po.POGEstado !== "DRAFT") {
    return (
      <div className="p-8 space-y-4">
        <p className="text-sm text-muted-foreground">
          Only draft purchase orders can be edited.
        </p>
        <Button onClick={() => router.push(`/purchase-orders/${secuencia}`)}>
          Back to purchase order
        </Button>
      </div>
    );
  }

  return (
    <PurchaseOrderCreateForm
      purchaseOrder={po}
      itemsSlot={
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
      }
    />
  );
}
