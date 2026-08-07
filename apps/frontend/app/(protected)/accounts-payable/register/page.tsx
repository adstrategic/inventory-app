import { LayoutWrapper } from "@/components/layout-wrapper";
import { RegisterPayableInvoiceForm } from "@/features/payable-invoices";

export default function RegisterPayableInvoicePage() {
  return (
    <LayoutWrapper pageTitle="Register Invoice">
      <RegisterPayableInvoiceForm />
    </LayoutWrapper>
  );
}
