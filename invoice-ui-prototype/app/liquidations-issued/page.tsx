import { LayoutWrapper } from "@/components/layout-wrapper";
import { IssuedLiquidationContent } from "@/components/liquidations-issued";
export default function IssuedLiquidationsPage() {
  return (
    <LayoutWrapper pageTitle="Issued Liquidations">
      <IssuedLiquidationContent />
    </LayoutWrapper>
  );
}
