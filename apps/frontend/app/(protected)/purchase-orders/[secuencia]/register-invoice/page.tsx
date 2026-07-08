import { LayoutWrapper } from "@/components/layout-wrapper";
import { RegisterPayableInvoiceForm } from "@/features/purchase-orders";

interface Props {
  params: { secuencia: string };
}

export default function RegisterInvoicePage({ params }: Props) {
  return (
    <LayoutWrapper pageTitle="Register Invoice">
      <RegisterPayableInvoiceForm secuencia={Number(params.secuencia)} />
    </LayoutWrapper>
  );
}
