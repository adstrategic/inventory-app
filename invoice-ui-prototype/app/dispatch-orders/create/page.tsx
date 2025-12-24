import { LayoutWrapper } from "@/components/layout-wrapper";
import { DispatchOrderForm } from "@/features/dispatch-orders";

export default function CreateInvoicePage() {
  return (
    <LayoutWrapper pageTitle="Create Dispatch Order">
      <DispatchOrderForm mode="create" />
    </LayoutWrapper>
  );
}
