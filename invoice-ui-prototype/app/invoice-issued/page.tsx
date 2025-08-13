import { IssuedInvoiceContent } from "@/components/invoice-issued-content";
import { LayoutWrapper } from "@/components/layout-wrapper";

export default function IssuedInvoices() {
  return (
    <LayoutWrapper pageTitle="Issued Invoices">
      <IssuedInvoiceContent />
    </LayoutWrapper>
  );
}
