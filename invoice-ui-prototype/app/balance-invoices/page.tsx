import { Suspense } from "react";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { SaldosFacturasContent } from "@/features/saldos-facturas/components/SaldosFacturasContent";
import { LoadingComponent } from "@/components/loading-component";

export default function BalanceInvoices() {
  return (
    <LayoutWrapper pageTitle="Balance Invoices">
      <Suspense fallback={<LoadingComponent variant="dashboard" />}>
        <SaldosFacturasContent />
      </Suspense>
    </LayoutWrapper>
  );
}
