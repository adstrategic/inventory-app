import { InvoiceContent } from "@/components/invoice-content";
import { LayoutWrapper } from "@/components/layout-wrapper";

export default function Invoice() {
  return (
    <LayoutWrapper pageTitle="Invoice">
      <InvoiceContent />
    </LayoutWrapper>
  );
}
