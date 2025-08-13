import { AlmacenesContent } from "@/components/almacenes/almacenes-content";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { SuspenseFallback } from "@/components/loading-component";
import { Suspense } from "react";

interface Props {
  searchParams: {
    page?: string;
    search?: string;
    limit?: string;
  };
}

export default async function AlmacenesPage() {
  return (
    <LayoutWrapper pageTitle="Warehouses">
      <Suspense fallback={<SuspenseFallback />}>
        <AlmacenesContent />
      </Suspense>
    </LayoutWrapper>
  );
}
