import { LayoutWrapper } from "@/components/layout-wrapper";
import { SaldosFacturasForm } from "@/features/saldos-facturas";

interface EditInvoicePageProps {
  params: Promise<{
    secuencia: string;
  }>;
}

export default async function EditInvoicePage({ params }: EditInvoicePageProps) {
  const resolvedParams = await params;
  return (
    <LayoutWrapper pageTitle="Edit Balance Invoice">
      <SaldosFacturasForm mode="edit" sequence={parseInt(resolvedParams.secuencia)} />
    </LayoutWrapper>
  );
}
