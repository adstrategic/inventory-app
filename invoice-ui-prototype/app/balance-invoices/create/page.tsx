import { LayoutWrapper } from "@/components/layout-wrapper";
import { SaldosFacturasForm } from "@/features/saldos-facturas";

export default function CreateInvoicePage() {
  return (
    <LayoutWrapper pageTitle="Create Invoice">
      <SaldosFacturasForm mode="create" />
    </LayoutWrapper>
  );
}
