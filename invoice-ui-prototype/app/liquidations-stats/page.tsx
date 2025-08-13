import { LiquidationContent } from "@/components/liquidations-stats-content";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { LiquidationsStatsShell } from "@/components/liquidations-stats-shell";

export default function Liquidations() {
  return (
    <LayoutWrapper pageTitle="Liquidations-stats">
      <LiquidationsStatsShell />
    </LayoutWrapper>
  );
}
