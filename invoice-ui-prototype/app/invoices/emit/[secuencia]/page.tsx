import { LayoutWrapper } from "@/components/layout-wrapper";
import { DispatchOrderForm } from "@/features/dispatch-orders";

interface EmitInvoicePageProps {
  params: {
    secuencia: string;
  };
}

export default function EmitInvoicePage({ params }: EmitInvoicePageProps) {
  return (
    <LayoutWrapper pageTitle="Emit Dispatch Order">
      <DispatchOrderForm mode="emit" sequence={parseInt(params.secuencia)} />
    </LayoutWrapper>
  );
}
