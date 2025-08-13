import { LayoutWrapper } from "@/components/layout-wrapper";
import { UnitsContent } from "@/components/units/units-content";

interface Props {
  searchParams: {
    page?: string;
    search?: string;
    limit?: string;
  };
}

export default async function UnitsPage() {
  return (
    <LayoutWrapper pageTitle="Units">
      <UnitsContent />
    </LayoutWrapper>
  );
}
