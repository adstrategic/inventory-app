import { LayoutWrapper } from "@/components/layout-wrapper";
import { SuspenseFallback } from "@/components/loading-component";
import { VendedoresContent } from "@/features/vendedores";
import { Suspense } from "react";

export default function VendorsPage() {
  return (
    <LayoutWrapper pageTitle="Vendors">
      <Suspense fallback={<SuspenseFallback />}>
        <VendedoresContent />
      </Suspense>
    </LayoutWrapper>
  );
}
