import { LayoutWrapper } from "@/components/layout-wrapper";
import { UnissuedLiquidationContent } from "@/components/liquidations-unissued";
export default function UnissuedLiquidationsPage() {
  return (
    <LayoutWrapper pageTitle="Unissued Liquidations">
      <UnissuedLiquidationContent />
    </LayoutWrapper>
  );
}
