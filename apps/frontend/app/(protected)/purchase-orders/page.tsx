import { Suspense } from "react";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { PurchaseOrdersContent } from "@/features/purchase-orders";
import { LoadingComponent } from "@/components/loading-component";

export default function PurchaseOrdersPage() {
  return (
    <LayoutWrapper pageTitle="Purchase Orders">
      <Suspense fallback={<LoadingComponent variant="dashboard" />}>
        <PurchaseOrdersContent />
      </Suspense>
    </LayoutWrapper>
  );
}
