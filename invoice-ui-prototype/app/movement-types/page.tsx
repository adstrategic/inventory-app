import { MovementTypesContent } from "@/components/tmovkar/movement-types-content";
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

export default async function MovementTypesPage() {
  return (
    <LayoutWrapper pageTitle="Movement Types">
      <Suspense fallback={<SuspenseFallback />}>
        <MovementTypesContent />
      </Suspense>
    </LayoutWrapper>
  );
}
