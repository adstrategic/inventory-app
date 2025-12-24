import { LayoutWrapper } from "@/components/layout-wrapper";
import { DispatchOrdersContent } from "@/features/dispatch-orders";

export default function DispatchOrders() {
  return (
    <LayoutWrapper pageTitle="Dispatch Orders">
      <DispatchOrdersContent />
    </LayoutWrapper>
  );
}
