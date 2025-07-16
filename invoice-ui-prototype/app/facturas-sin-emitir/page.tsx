import { FacturasSinEmitirContent } from "@/components/facturas-sin-emitir-content";
import { LayoutWrapper } from "@/components/layout-wrapper";

export default function FacturasSinEmitir() {
  return (
    <LayoutWrapper pageTitle="Unissued Invoices">
      <FacturasSinEmitirContent />
    </LayoutWrapper>
  );
}
