import { LayoutWrapper } from "@/components/layout-wrapper";
import { PurchaseOrderCreateForm } from "@/features/purchase-orders";

export default function CreatePurchaseOrderPage() {
  return (
    <LayoutWrapper pageTitle="New Purchase Order">
      <PurchaseOrderCreateForm />
    </LayoutWrapper>
  );
}
