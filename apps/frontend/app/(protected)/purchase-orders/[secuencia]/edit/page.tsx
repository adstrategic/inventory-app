import { LayoutWrapper } from "@/components/layout-wrapper";
import { PurchaseOrderEditForm } from "@/features/purchase-orders";

interface Props {
  params: { secuencia: string };
}

export default function EditPurchaseOrderPage({ params }: Props) {
  return (
    <LayoutWrapper pageTitle="Edit Purchase Order">
      <PurchaseOrderEditForm secuencia={Number(params.secuencia)} />
    </LayoutWrapper>
  );
}
