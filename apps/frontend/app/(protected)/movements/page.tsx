import { LayoutWrapper } from "@/components/layout-wrapper";
import { SuspenseFallback } from "@/components/loading-component";
import { MovementContent } from "@/features/movements";
import { Suspense } from "react";

export default function MovementsPage() {
  return (
    <LayoutWrapper pageTitle="Movements">
      <Suspense fallback={<SuspenseFallback />}>
        <MovementContent />
      </Suspense>
    </LayoutWrapper>
  );
}
