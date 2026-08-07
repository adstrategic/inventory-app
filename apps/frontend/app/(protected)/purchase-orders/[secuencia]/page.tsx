import { LayoutWrapper } from "@/components/layout-wrapper";
import { PurchaseOrderDetails } from "@/features/purchase-orders";

interface Props {
  params: Promise<{ secuencia: string }>;
}

export default async function PurchaseOrderDetailPage({ params }: Props) {
  const resolvedParams = await params;
  return (
    <LayoutWrapper pageTitle="Purchase Order Details">
      <PurchaseOrderDetails secuencia={Number(resolvedParams.secuencia)} />
    </LayoutWrapper>
  );
}
