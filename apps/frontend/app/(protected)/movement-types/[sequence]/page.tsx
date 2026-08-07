import { MovementTypeDetail } from "@/features/movement-types";
import { LayoutWrapper } from "@/components/layout-wrapper";

interface Props {
  params: Promise<{
    sequence: string;
  }>;
}

export default async function MovementTypeDetailsPage({ params }: Props) {
  const resolvedParams = await params;
  const sequence = parseInt(resolvedParams.sequence);

  if (isNaN(sequence)) {
    return (
      <LayoutWrapper pageTitle="Invalid Movement Type">
        <div className="p-8 text-center">
          <h1 className="text-2xl font-bold text-red-600">
            Invalid Movement Type
          </h1>
          <p className="text-muted-foreground mt-2">
            The movement type sequence number is invalid.
          </p>
        </div>
      </LayoutWrapper>
    );
  }

  return (
    <LayoutWrapper pageTitle="Movement Type Details">
      <MovementTypeDetail sequence={sequence} />
    </LayoutWrapper>
  );
}
