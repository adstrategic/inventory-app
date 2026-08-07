import { Suspense } from "react";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { LiquidationsContent } from "@/features/liquidations";
import { LoadingComponent } from "@/components/loading-component";

export default function LiquidationsPage() {
  return (
    <LayoutWrapper pageTitle="Liquidations">
      <Suspense fallback={<LoadingComponent variant="dashboard" />}>
        <LiquidationsContent />
      </Suspense>
    </LayoutWrapper>
  );
}
