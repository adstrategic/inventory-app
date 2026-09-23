"use client";

import { LayoutWrapper } from "@/components/layout-wrapper";
import { SuspenseFallback } from "@/components/loading-component";
import { ProductQualityContent } from "@/features/product-quality";
import { Suspense } from "react";

export default function ProductQualityPage() {
  return (
    <LayoutWrapper pageTitle="Product Quality">
      <Suspense fallback={<SuspenseFallback />}>
        <ProductQualityContent />
      </Suspense>
    </LayoutWrapper>
  );
}
