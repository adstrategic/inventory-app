import { LayoutWrapper } from "@/components/layout-wrapper";
import { SaldosFacturasDetails } from "@/features/saldos-facturas";

interface BalanceInvoiceDetailPageProps {
  params: {
    secuencia: string;
  };
}

export default function BalanceInvoiceDetailPage({
  params,
}: BalanceInvoiceDetailPageProps) {
  return (
    <LayoutWrapper pageTitle="Balance Invoice Details">
      <SaldosFacturasDetails facturaSequence={params.secuencia} />
    </LayoutWrapper>
  );
}
