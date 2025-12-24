import { LayoutWrapper } from "@/components/layout-wrapper";
import { VendedorDetails } from "@/features/vendedores";
import { notFound } from "next/navigation";

interface VendedorPageProps {
  params: Promise<{
    secuencia: string;
  }>;
}

export default async function VendedorPage({ params }: VendedorPageProps) {
  const { secuencia } = await params;
  if (!secuencia) {
    notFound();
  }

  return (
    <LayoutWrapper pageTitle="Vendor details">
      <VendedorDetails vendedorSequence={secuencia} />
    </LayoutWrapper>
  );
}
