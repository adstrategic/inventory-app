import { LayoutWrapper } from "@/components/layout-wrapper";
import { FacturasContent } from "@/features/facturas/components/FacturasContent";

export default function DispatchOrders() {
  return (
    <LayoutWrapper pageTitle="Invoices">
      <FacturasContent />
    </LayoutWrapper>
  );
}
