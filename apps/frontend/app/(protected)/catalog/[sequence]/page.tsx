import { LayoutWrapper } from "@/components/layout-wrapper";
import { ProductDetail } from "@/features/products";
import { notFound } from "next/navigation";

interface ProductPageProps {
  params: Promise<{
    sequence: string;
  }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { sequence } = await params;

  if (!sequence) {
    notFound();
  }

  return (
    <LayoutWrapper pageTitle="Product details">
      <ProductDetail productSecuencia={sequence} />
    </LayoutWrapper>
  );
}
