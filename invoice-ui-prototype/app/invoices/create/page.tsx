import { LayoutWrapper } from "@/components/layout-wrapper";
import { FacturasForm } from "@/features/facturas/forms/FacturasForm";

export default function CreateInvoicePage() {
  return (
    <LayoutWrapper pageTitle="Create Invoice">
      <FacturasForm mode="create" />
    </LayoutWrapper>
  );
}
