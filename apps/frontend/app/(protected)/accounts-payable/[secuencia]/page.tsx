import { LayoutWrapper } from "@/components/layout-wrapper";
import { PayableInvoiceDetails } from "@/features/payable-invoices";

interface Props {
  params: { secuencia: string };
}

export default function PayableInvoiceDetailPage({ params }: Props) {
  return (
    <LayoutWrapper pageTitle="Payable Invoice Details">
      <PayableInvoiceDetails secuencia={Number(params.secuencia)} />
    </LayoutWrapper>
  );
}
