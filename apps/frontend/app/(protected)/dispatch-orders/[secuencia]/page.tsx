import { LayoutWrapper } from "@/components/layout-wrapper";
import { DispatchOrderDetails } from "@/features/dispatch-orders";

interface DispatchOrderDetailPageProps {
  params: Promise<{
    secuencia: string;
  }>;
}

export default async function DispatchOrderDetailPage({
  params,
}: DispatchOrderDetailPageProps) {
  const resolvedParams = await params;
  return (
    <LayoutWrapper pageTitle="Dispatch Order Details">
      <DispatchOrderDetails dispatchOrderSequence={resolvedParams.secuencia} />
    </LayoutWrapper>
  );
}
