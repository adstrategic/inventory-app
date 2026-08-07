import { LayoutWrapper } from "@/components/layout-wrapper";
import { PayableInvoiceDetails } from "@/features/payable-invoices";

interface Props {
  params: Promise<{ secuencia: string }>;
}

export default async function PayableInvoiceDetailPage({ params }: Props) {
  const resolvedParams = await params;
  return (
    <LayoutWrapper pageTitle="Payable Invoice Details">
      <PayableInvoiceDetails secuencia={Number(resolvedParams.secuencia)} />
    </LayoutWrapper>
  );
}
