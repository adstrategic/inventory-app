import { LayoutWrapper } from "@/components/layout-wrapper";
import { FacturasForm } from "@/features/facturas";

interface EditInvoicePageProps {
  params: {
    secuencia: string;
  };
}

export default function EditInvoicePage({ params }: EditInvoicePageProps) {
  return (
    <LayoutWrapper pageTitle="Edit Invoice">
      <FacturasForm mode="edit" sequence={parseInt(params.secuencia)} />
    </LayoutWrapper>
  );
}
