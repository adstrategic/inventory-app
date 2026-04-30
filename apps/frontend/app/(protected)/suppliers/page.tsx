import { LayoutWrapper } from "@/components/layout-wrapper";
import { SuspenseFallback } from "@/components/loading-component";
import { ProveedoresContent } from "@/components/suppliers/suppliers-content";
import { Suspense } from "react";

export default function SuppliersPage() {
  return (
    <LayoutWrapper pageTitle="Suppliers">
      <Suspense fallback={<SuspenseFallback />}>
        <ProveedoresContent />
      </Suspense>
    </LayoutWrapper>
  );
}
