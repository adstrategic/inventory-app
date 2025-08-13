import { KardexContent } from "@/components/kardex/kardex-content";
import { LayoutWrapper } from "@/components/layout-wrapper";

interface Props {
  searchParams: {
    page?: string;
    search?: string;
    limit?: string;
  };
}

export default async function KardexPage() {
  return (
    <LayoutWrapper pageTitle="Kardex">
      <KardexContent />
    </LayoutWrapper>
  );
}
