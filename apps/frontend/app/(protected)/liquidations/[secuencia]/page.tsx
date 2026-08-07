import { LayoutWrapper } from "@/components/layout-wrapper";
import { LiquidationDocument } from "@/features/liquidations";

interface Props {
  params: Promise<{ secuencia: string }>;
}

export default async function LiquidationDetailPage({ params }: Props) {
  const resolvedParams = await params;
  return (
    <LayoutWrapper pageTitle="Liquidation">
      <LiquidationDocument secuencia={Number(resolvedParams.secuencia)} />
    </LayoutWrapper>
  );
}
