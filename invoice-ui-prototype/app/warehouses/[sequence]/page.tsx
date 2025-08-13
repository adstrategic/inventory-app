import { LayoutWrapper } from "@/components/layout-wrapper";
import { AlmacenDetails } from "@/components/almacenes/almacen-details";
import { notFound } from "next/navigation";

interface AlmacenPageProps {
  params: Promise<{
    sequence: string;
  }>;
}

export default async function AlmacenPage({ params }: AlmacenPageProps) {
  const { sequence } = await params;

  if (!sequence) {
    notFound();
  }

  return (
    <LayoutWrapper pageTitle="Warehouse details">
      <AlmacenDetails almacenSequence={sequence} />
    </LayoutWrapper>
  );
}
