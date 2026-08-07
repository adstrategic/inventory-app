import { LayoutWrapper } from "@/components/layout-wrapper";
import { DispatchOrderForm } from "@/features/dispatch-orders";

interface EmitInvoicePageProps {
  params: Promise<{
    secuencia: string;
  }>;
}

export default async function EmitInvoicePage({ params }: EmitInvoicePageProps) {
  const resolvedParams = await params;
  return (
    <LayoutWrapper pageTitle="Emit Dispatch Order">
      <DispatchOrderForm mode="emit" sequence={parseInt(resolvedParams.secuencia)} />
    </LayoutWrapper>
  );
}
