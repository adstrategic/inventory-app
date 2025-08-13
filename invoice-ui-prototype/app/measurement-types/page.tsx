import { LayoutWrapper } from "@/components/layout-wrapper";
import { SuspenseFallback } from "@/components/loading-component";
import { UnitsContent } from "@/components/units/units-content";
import { Suspense } from "react";

interface Props {
  searchParams: {
    page?: string;
    search?: string;
    limit?: string;
  };
}

export default async function UnitsPage() {
  return (
    <LayoutWrapper pageTitle="Units">
      <Suspense fallback={<SuspenseFallback />}>
        <UnitsContent />
      </Suspense>
    </LayoutWrapper>
  );
}
