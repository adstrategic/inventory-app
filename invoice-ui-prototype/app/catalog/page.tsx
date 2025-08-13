import { LayoutWrapper } from "@/components/layout-wrapper";
import { CatalogContent } from "@/components/catalog-content";
import { ProductsContent } from "@/components/products/products-content";
import { SuspenseFallback } from "@/components/loading-component";
import { Suspense } from "react";

export default function CatalogPage() {
  return (
    <LayoutWrapper pageTitle="Catalog">
      <Suspense fallback={<SuspenseFallback />}>
        <ProductsContent />
      </Suspense>
    </LayoutWrapper>
  );
}
