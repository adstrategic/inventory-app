import { LayoutWrapper } from "@/components/layout-wrapper";
import { SupplierDetails } from "@/components/suppliers/supplier-details";
import { notFound } from "next/navigation";

interface SupplierPageProps {
  params: Promise<{
    secuencia: string;
  }>;
}

export default async function SupplierPage({ params }: SupplierPageProps) {
  const { secuencia } = await params;
  if (!secuencia) {
    notFound();
  }

  return (
    <LayoutWrapper pageTitle="Supplier details">
      <SupplierDetails supplierSequence={secuencia} />
    </LayoutWrapper>
  );
}
