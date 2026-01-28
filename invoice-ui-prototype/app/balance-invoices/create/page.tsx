import { LayoutWrapper } from "@/components/layout-wrapper";
import { SaldosFacturasForm } from "@/features/saldos-facturas";

export default function CreateInvoicePage() {
  return (
    <LayoutWrapper pageTitle="Create Balance Invoice">
      <SaldosFacturasForm mode="create" />
    </LayoutWrapper>
  );
}
