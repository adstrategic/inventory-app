import { LayoutWrapper } from "@/components/layout-wrapper";
import { MovementDetail } from "@/features/movements";
import { notFound } from "next/navigation";

interface MovementDetailsPageProps {
  params: Promise<{
    secuencia: string;
  }>;
}

export default async function MovementDetailsPage({
  params,
}: MovementDetailsPageProps) {
  const { secuencia } = await params;
  const sequenceNumber = parseInt(secuencia, 10);

  if (!secuencia || Number.isNaN(sequenceNumber) || sequenceNumber <= 0) {
    notFound();
  }

  return (
    <LayoutWrapper pageTitle="Movement Details">
      <MovementDetail secuencia={sequenceNumber} />
    </LayoutWrapper>
  );
}
