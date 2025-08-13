import { LayoutWrapper } from "@/components/layout-wrapper";
import { DispatchOrdersContent } from "@/components/dispatch-orders-content";

export default function DispatchOrders() {
  return (
    <LayoutWrapper pageTitle="Dispatch Orders">
      <DispatchOrdersContent />
    </LayoutWrapper>
  );
}
