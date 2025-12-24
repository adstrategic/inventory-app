import { LayoutWrapper } from "@/components/layout-wrapper";
import { DispatchOrderForm } from "@/features/dispatch-orders";

interface EditInvoicePageProps {
  params: {
    secuencia: string;
  };
}

export default function EditInvoicePage({ params }: EditInvoicePageProps) {
  return (
    <LayoutWrapper pageTitle="Edit Dispatch Order">
      <DispatchOrderForm mode="edit" sequence={parseInt(params.secuencia)} />
    </LayoutWrapper>
  );
}
