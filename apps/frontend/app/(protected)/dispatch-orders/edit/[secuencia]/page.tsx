import { LayoutWrapper } from "@/components/layout-wrapper";
import { DispatchOrderForm } from "@/features/dispatch-orders";

interface EditInvoicePageProps {
  params: Promise<{
    secuencia: string;
  }>;
}

export default async function EditInvoicePage({ params }: EditInvoicePageProps) {
  const resolvedParams = await params;
  return (
    <LayoutWrapper pageTitle="Edit Dispatch Order">
      <DispatchOrderForm mode="edit" sequence={parseInt(resolvedParams.secuencia)} />
    </LayoutWrapper>
  );
}
