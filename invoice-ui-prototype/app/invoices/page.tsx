import { LayoutWrapper } from "@/components/layout-wrapper";
import { FacturasContent } from "@/features/facturas/components/FacturasContent";
import { Suspense } from "react";
import { LoadingComponent } from "@/components/loading-component";

export default function DispatchOrders() {
  return (
    <LayoutWrapper pageTitle="Invoices">
      <Suspense fallback={<LoadingComponent variant="dashboard" />}>
        <FacturasContent />
      </Suspense>
    </LayoutWrapper>
  );
}
