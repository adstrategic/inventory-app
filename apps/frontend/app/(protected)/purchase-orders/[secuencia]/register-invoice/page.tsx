import { LayoutWrapper } from "@/components/layout-wrapper";
import { RegisterPayableInvoiceForm } from "@/features/purchase-orders";

interface Props {
  params: Promise<{ secuencia: string }>;
}

export default async function RegisterInvoicePage({ params }: Props) {
  const resolvedParams = await params;
  return (
    <LayoutWrapper pageTitle="Register Invoice">
      <RegisterPayableInvoiceForm secuencia={Number(resolvedParams.secuencia)} />
    </LayoutWrapper>
  );
}
