import { Suspense } from "react";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { DispatchOrdersContent } from "@/features/dispatch-orders";
import { LoadingComponent } from "@/components/loading-component";

export default function DispatchOrders() {
  return (
    <LayoutWrapper pageTitle="Dispatch Orders">
      <Suspense fallback={<LoadingComponent variant="dashboard" />}>
        <DispatchOrdersContent />
      </Suspense>
    </LayoutWrapper>
  );
}
