import { LayoutWrapper } from "@/components/layout-wrapper";
import { FacturasDetails } from "@/features/facturas";

interface InvoiceDetailPageProps {
  params: Promise<{
    secuencia: string;
  }>;
}

export default async function InvoiceDetailPage({ params }: InvoiceDetailPageProps) {
  const resolvedParams = await params;
  return (
    <LayoutWrapper pageTitle="Invoice Details">
      <FacturasDetails facturaSequence={resolvedParams.secuencia} />
    </LayoutWrapper>
  );
}
