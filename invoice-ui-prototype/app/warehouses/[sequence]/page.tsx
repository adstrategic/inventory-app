import { LayoutWrapper } from "@/components/layout-wrapper";
import { AlmacenDetail } from "@/features/almacenes";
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
      <AlmacenDetail almacenSequence={sequence} />
    </LayoutWrapper>
  );
}
