"use client";

import { LayoutWrapper } from "@/components/layout-wrapper";
import { CatalogContent } from "@/components/catalog-content";
import { ProductContent } from "@/features/products";
import { SuspenseFallback } from "@/components/loading-component";
import { Suspense } from "react";

export default function CatalogPage() {
  return (
    <LayoutWrapper pageTitle="Catalog">
      <Suspense fallback={<SuspenseFallback />}>
        <ProductContent />
      </Suspense>
    </LayoutWrapper>
  );
}
