import { LayoutWrapper } from "@/components/layout-wrapper";
import { RegisterInvoiceFromPackageListsForm } from "@/features/payable-invoices";

export default function RegisterPayableInvoicePage() {
  return (
    <LayoutWrapper pageTitle="Register Invoice">
      <RegisterInvoiceFromPackageListsForm />
    </LayoutWrapper>
  );
}
