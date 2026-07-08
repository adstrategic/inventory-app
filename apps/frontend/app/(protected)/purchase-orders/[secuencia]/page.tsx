import { LayoutWrapper } from "@/components/layout-wrapper";
import { PurchaseOrderDetails } from "@/features/purchase-orders";

interface Props {
  params: { secuencia: string };
}

export default function PurchaseOrderDetailPage({ params }: Props) {
  return (
    <LayoutWrapper pageTitle="Purchase Order Details">
      <PurchaseOrderDetails secuencia={Number(params.secuencia)} />
    </LayoutWrapper>
  );
}
