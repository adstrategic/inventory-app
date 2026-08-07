import { LayoutWrapper } from "@/components/layout-wrapper";
import { SaldosFacturasDetails } from "@/features/saldos-facturas";

interface BalanceInvoiceDetailPageProps {
  params: Promise<{
    secuencia: string;
  }>;
}

export default async function BalanceInvoiceDetailPage({
  params,
}: BalanceInvoiceDetailPageProps) {
  const resolvedParams = await params;
  return (
    <LayoutWrapper pageTitle="Balance Invoice Details">
      <SaldosFacturasDetails facturaSequence={resolvedParams.secuencia} />
    </LayoutWrapper>
  );
}
