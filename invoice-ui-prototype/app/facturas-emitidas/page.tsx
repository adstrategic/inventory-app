import { FacturasEmitidasContent } from "@/components/facturas-emitidas-content";
import { LayoutWrapper } from "@/components/layout-wrapper";

export default function FacturasEmitidas() {
  return (
    <LayoutWrapper pageTitle="Issued Invoices">
      <FacturasEmitidasContent />
    </LayoutWrapper>
  );
}
