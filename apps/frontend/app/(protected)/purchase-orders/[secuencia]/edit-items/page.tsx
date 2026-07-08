import { LayoutWrapper } from "@/components/layout-wrapper";
import { EditIssuedItemsForm } from "@/features/purchase-orders";

interface Props {
  params: { secuencia: string };
}

export default function EditIssuedItemsPage({ params }: Props) {
  return (
    <LayoutWrapper pageTitle="Edit Items">
      <EditIssuedItemsForm secuencia={Number(params.secuencia)} />
    </LayoutWrapper>
  );
}
