import { LayoutWrapper } from "@/components/layout-wrapper";
import { UnitDetails } from "@/components/units/unit-details";
import { notFound } from "next/navigation";

interface UnitPageProps {
  params: Promise<{
    sequence: string;
  }>;
}

export default async function UnitPage({ params }: UnitPageProps) {
  const { sequence } = await params;

  if (!sequence) {
    notFound();
  }

  return (
    <LayoutWrapper pageTitle="Unit details">
      <UnitDetails unitSequence={sequence} />
    </LayoutWrapper>
  );
}
