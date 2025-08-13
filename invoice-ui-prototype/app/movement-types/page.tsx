import { MovementTypesContent } from "@/components/tmovkar/movement-types-content";
import { LayoutWrapper } from "@/components/layout-wrapper";

interface Props {
  searchParams: {
    page?: string;
    search?: string;
    limit?: string;
  };
}

export default async function MovementTypesPage() {
  return (
    <LayoutWrapper pageTitle="Movement Types">
      <MovementTypesContent />
    </LayoutWrapper>
  );
}
