import { LayoutWrapper } from "@/components/layout-wrapper";
import { SuspenseFallback } from "@/components/loading-component";
import { MovementsContent } from "@/components/movkar/movements-content";
import { Suspense } from "react";

export default function MovementsPage() {
  return (
    <LayoutWrapper pageTitle="Movements">
      <Suspense fallback={<SuspenseFallback />}>
        <MovementsContent />
      </Suspense>
    </LayoutWrapper>
  );
}

