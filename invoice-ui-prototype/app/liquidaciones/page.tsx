import { LiquidacionesContent } from "@/components/liquidaciones-content";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { LiquidacionesShell } from "@/components/liquidaciones-shell";

export default function Liquidaciones() {
  return (
    <LayoutWrapper pageTitle="Settlements">
      <LiquidacionesShell />
    </LayoutWrapper>
  );
}
