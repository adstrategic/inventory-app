import { LayoutWrapper } from "@/components/layout-wrapper";
import { PurchaseOrderEditForm } from "@/features/purchase-orders";

interface Props {
  params: Promise<{ secuencia: string }>;
}

export default async function EditPurchaseOrderPage({ params }: Props) {
  const resolvedParams = await params;
  return (
    <LayoutWrapper pageTitle="Edit Purchase Order">
      <PurchaseOrderEditForm secuencia={Number(resolvedParams.secuencia)} />
    </LayoutWrapper>
  );
}
