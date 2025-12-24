import { LayoutWrapper } from "@/components/layout-wrapper";
import { SaldosFacturasContent } from "@/features/saldos-facturas/components/SaldosFacturasContent";

export default function DispatchOrders() {
  return (
    <LayoutWrapper pageTitle="Invoices">
      <SaldosFacturasContent />
    </LayoutWrapper>
  );
}
