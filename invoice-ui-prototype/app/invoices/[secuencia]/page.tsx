import { LayoutWrapper } from "@/components/layout-wrapper";
import { FacturasDetails } from "@/features/facturas";

interface InvoiceDetailPageProps {
  params: {
    secuencia: string;
  };
}

export default function InvoiceDetailPage({ params }: InvoiceDetailPageProps) {
  return (
    <LayoutWrapper pageTitle="Invoice Details">
      <FacturasDetails facturaSequence={params.secuencia} />
    </LayoutWrapper>
  );
}
