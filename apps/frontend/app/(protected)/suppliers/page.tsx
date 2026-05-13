import { LayoutWrapper } from "@/components/layout-wrapper";
import { SuspenseFallback } from "@/components/loading-component";
import { SuppliersContent } from "@/features/suppliers";
import { Suspense } from "react";

export default function SuppliersPage() {
  return (
    <LayoutWrapper pageTitle="Suppliers">
      <Suspense fallback={<SuspenseFallback />}>
        <SuppliersContent />
      </Suspense>
    </LayoutWrapper>
  );
}
