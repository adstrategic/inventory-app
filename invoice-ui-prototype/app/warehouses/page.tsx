import { AlmacenesContent } from "@/components/almacenes/almacenes-content";
import { LayoutWrapper } from "@/components/layout-wrapper";

interface Props {
  searchParams: {
    page?: string;
    search?: string;
    limit?: string;
  };
}

export default async function AlmacenesPage() {
  return (
    <LayoutWrapper pageTitle="Warehouses">
      <AlmacenesContent />
    </LayoutWrapper>
  );
}
