import { LayoutWrapper } from "@/components/layout-wrapper";
import { EditIssuedItemsForm } from "@/features/purchase-orders";

interface Props {
  params: Promise<{ secuencia: string }>;
}

export default async function EditIssuedItemsPage({ params }: Props) {
  const resolvedParams = await params;
  return (
    <LayoutWrapper pageTitle="Edit Items">
      <EditIssuedItemsForm secuencia={Number(resolvedParams.secuencia)} />
    </LayoutWrapper>
  );
}
