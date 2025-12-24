import { LayoutWrapper } from "@/components/layout-wrapper";
import { DispatchOrderDetails } from "@/features/dispatch-orders";

interface DispatchOrderDetailPageProps {
  params: {
    secuencia: string;
  };
}

export default function DispatchOrderDetailPage({
  params,
}: DispatchOrderDetailPageProps) {
  return (
    <LayoutWrapper pageTitle="Dispatch Order Details">
      <DispatchOrderDetails dispatchOrderSequence={params.secuencia} />
    </LayoutWrapper>
  );
}
