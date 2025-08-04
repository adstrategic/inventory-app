import { LayoutWrapper } from "@/components/layout-wrapper";
import { ProductsContent } from "@/components/products/products-content";

interface Props {
  searchParams: {
    page?: string;
    search?: string;
    limit?: string;
  };
}

export default async function ProveedoresPage() {
  return (
    <LayoutWrapper pageTitle="Products">
      <ProductsContent />
    </LayoutWrapper>
  );
}
