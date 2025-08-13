import { LayoutWrapper } from "@/components/layout-wrapper";
import { CatalogContent } from "@/components/catalog-content";
import { ProductsContent } from "@/components/products/products-content";

export default function CatalogPage() {
  return (
    <LayoutWrapper pageTitle="Catalog">
      <ProductsContent />
    </LayoutWrapper>
  );
}
