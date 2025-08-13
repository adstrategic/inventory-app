import { UnissuedInvoiceContent } from "@/components/invoice-unissued-content";
import { LayoutWrapper } from "@/components/layout-wrapper";

export default function UnissuedInvoices() {
  return (
    <LayoutWrapper pageTitle="Unissued Invoices">
      <UnissuedInvoiceContent />
    </LayoutWrapper>
  );
}
