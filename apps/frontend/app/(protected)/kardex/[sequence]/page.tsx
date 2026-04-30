import { LayoutWrapper } from "@/components/layout-wrapper";
import { KardexDetails } from "@/components/kardex/kardex-details";
import { notFound } from "next/navigation";

interface KardexPageProps {
  params: Promise<{
    sequence: string;
  }>;
}

export default async function KardexPage({ params }: KardexPageProps) {
  const { sequence } = await params;

  if (!sequence) {
    notFound();
  }

  return (
    <LayoutWrapper pageTitle="Kardex Details">
      <KardexDetails kardexSequence={sequence} />
    </LayoutWrapper>
  );
}
