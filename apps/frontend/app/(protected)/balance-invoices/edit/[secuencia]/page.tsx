import { LayoutWrapper } from "@/components/layout-wrapper";
import { SaldosFacturasForm } from "@/features/saldos-facturas";

interface EditInvoicePageProps {
  params: {
    secuencia: string;
  };
}

export default function EditInvoicePage({ params }: EditInvoicePageProps) {
  return (
    <LayoutWrapper pageTitle="Edit Balance Invoice">
      <SaldosFacturasForm mode="edit" sequence={parseInt(params.secuencia)} />
    </LayoutWrapper>
  );
}
